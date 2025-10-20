import { useState, useCallback } from "react";
import { config } from "@/lib/config";
import { AssetGenerationRequest, AssetStatusResponse } from "@/lib/types";

export interface AssetRequestBody {
  prompt: string;
  style?: string;
  aspect_ratio?: string;
  user_id?: string;
  request_id?: string;
}

export function useAssetGeneration() {
  const [statuses, setStatuses] = useState<Map<string, AssetStatusResponse>>(new Map());
  const [loading, setLoading] = useState<Map<string, boolean>>(new Map());
  const [errors, setErrors] = useState<Map<string, string | null>>(new Map());
  const [isPolling, setIsPolling] = useState<Map<string, boolean>>(new Map());

  const validateRequestBody = (body: AssetRequestBody): Required<AssetRequestBody> => {
    if (!body.prompt || body.prompt.length < 10 || body.prompt.length > 1000) {
      throw new Error("Prompt must be between 10 and 1000 characters");
    }
    return {
      prompt: body.prompt,
      style: body.style || "natural",
      aspect_ratio: body.aspect_ratio || "1:1",
      user_id: body.user_id || "anonymous",
      request_id: body.request_id || crypto?.randomUUID?.() || `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    };
  };

  const generateAsset = useCallback(async (body: AssetRequestBody) => {
    const validatedBody = validateRequestBody(body);
    const requestId = validatedBody.request_id;
    setLoading((prev) => new Map(prev).set(requestId, true));
    setErrors((prev) => new Map(prev).set(requestId, null));
    setStatuses((prev) => new Map(prev).set(requestId, { ...validatedBody, status: "pending", created_at: new Date().toISOString() }));

    try {
      console.log("Sending POST request to:", `${config.api.baseUrl}/api/assets`, "Body:", validatedBody);
      const res = await fetch(`/api/assets`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validatedBody),
      });
      const contentType = res.headers.get("content-type");
      if (!res.ok) {
        const text = await res.text();
        console.error("POST Error Response:", res.status, res.statusText, text);
        throw new Error(`Failed to request asset generation: ${res.status} ${res.statusText} - ${text.slice(0, 200)}`);
      }
      let data;
      if (contentType?.includes("application/xml")) {
        const text = await res.text();
        console.warn("Received XML response, parsing manually:", text);
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(text, "application/xml");
        const messageId = xmlDoc.querySelector("MessageId")?.textContent;
        if (!messageId) {
          throw new Error("Failed to parse XML response: Missing MessageId");
        }
        data = { message: "Image generation request queued", request_id: requestId };
      } else if (contentType?.includes("application/json")) {
        data = await res.json();
      } else {
        const text = await res.text();
        console.error("Non-JSON/XML POST Response:", contentType, text);
        throw new Error(`Unexpected response format: Expected JSON or XML, received ${contentType} - ${text.slice(0, 200)}`);
      }
      console.log("POST Success Response:", data);
      setStatuses((prev) => new Map(prev).set(requestId, { ...validatedBody, ...data, request_id: requestId, status: "pending", created_at: new Date().toISOString() }));
      startPolling(requestId);
      return { request_id: requestId };
    } catch (e: any) {
      console.error("Generate Asset Error:", e);
      setErrors((prev) => new Map(prev).set(requestId, e.message || "Unknown error"));
      setLoading((prev) => new Map(prev).set(requestId, false));
      throw e;
    }
  }, []);

  const pollStatus = useCallback(async (requestId: string, maxAttempts = 30, interval = 5000) => {
    let attempts = 0;

    const poll = async () => {
      if (attempts >= maxAttempts) {
        setErrors((prev) => new Map(prev).set(requestId, "Polling timeout: Image generation took too long"));
        setLoading((prev) => new Map(prev).set(requestId, false));
        setIsPolling((prev) => new Map(prev).set(requestId, false));
        return;
      }

      try {
        console.log("Polling GET request for:", `${config.api.baseUrl}/api/assets/${requestId}`);
        const res = await fetch(`/api/assets/${requestId}`);
        const contentType = res.headers.get("content-type");
        if (!res.ok) {
          const text = await res.text();
          console.error("GET Error Response:", res.status, res.statusText, text);
          throw new Error(`Failed to fetch asset status: ${res.status} ${res.statusText} - ${text.slice(0, 200)}`);
        }
        if (!contentType?.includes("application/json")) {
          const text = await res.text();
          console.error("Non-JSON GET Response:", contentType, text);
          throw new Error(`Unexpected response format: Expected JSON, received ${contentType} - ${text.slice(0, 200)}`);
        }
        const data: AssetStatusResponse = await res.json();
        console.log("GET Success Response:", data);
        setStatuses((prev) => new Map(prev).set(requestId, data));

        if (data.status === "completed" || data.status === "failed") {
          setLoading((prev) => new Map(prev).set(requestId, false));
          setIsPolling((prev) => new Map(prev).set(requestId, false));
          if (data.status === "failed") {
            setErrors((prev) => new Map(prev).set(requestId, "Image generation failed"));
          }
        } else {
          attempts++;
          setTimeout(poll, interval);
        }
      } catch (e: any) {
        console.error("Poll Error:", e);
        attempts++;
        if (attempts >= maxAttempts) {
          setErrors((prev) => new Map(prev).set(requestId, e.message || "Failed to fetch asset status"));
          setLoading((prev) => new Map(prev).set(requestId, false));
          setIsPolling((prev) => new Map(prev).set(requestId, false));
        } else {
          setTimeout(poll, interval);
        }
      }
    };

    poll();
  }, []);

  const startPolling = useCallback((requestId: string) => {
    setIsPolling((prev) => new Map(prev).set(requestId, true));
    pollStatus(requestId);
  }, [pollStatus]);

  return {
    statuses,
    loading,
    errors,
    isPolling,
    generateAsset,
    startPolling,
    setStatuses,
  };
}