/**
 * TradeFlow API Client
 * Manages HTTP communication and Server-Sent Events (SSE) with the FastAPI backend.
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

async function fetchAPI(path: string, options: RequestInit = {}) {
  const url = `${API_BASE}${path}`;
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let errorMsg = `API Error: ${response.status} ${response.statusText}`;
    try {
      const errBody = await response.json();
      if (errBody && errBody.detail) {
        errorMsg = typeof errBody.detail === 'string' ? errBody.detail : JSON.stringify(errBody.detail);
      }
    } catch {
      // Ignore if not JSON
    }
    throw new Error(errorMsg);
  }

  // Handle empty responses
  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export const api = {
  // Business
  business: {
    getProfile: () => fetchAPI('/api/business/profile'),
    updateProfile: (data: any) => fetchAPI('/api/business/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
    onboard: (data: any) => fetchAPI('/api/business/onboard', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  },

  // Products
  products: {
    list: () => fetchAPI('/api/products'),
    create: (data: any) => fetchAPI('/api/products', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    classifyHS: (name: string, description: string, originCountry: string) => fetchAPI('/api/products/classify-hs', {
      method: 'POST',
      body: JSON.stringify({ name, description, origin_country: originCountry }),
    }),
    getDuties: (productId: number) => fetchAPI(`/api/products/${productId}/duties`),
  },

  // Shipments
  shipments: {
    list: (filters: { status?: string; type?: string } = {}) => {
      const params = new URLSearchParams();
      if (filters.status) params.append('status', filters.status);
      if (filters.type) params.append('type', filters.type);
      const query = params.toString() ? `?${params.toString()}` : '';
      return fetchAPI(`/api/shipments${query}`);
    },
    get: (id: number) => fetchAPI(`/api/shipments/${id}`),
    create: (data: any) => fetchAPI('/api/shipments', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    updateStatus: (id: number, status: string) => fetchAPI(`/api/shipments/${id}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(status), // The backend expects a raw JSON string for the status in some setups, or a body
    }),
    checkCompliance: (id: number) => fetchAPI(`/api/shipments/${id}/compliance-check`),
  },

  // Documents
  documents: {
    list: () => fetchAPI('/api/documents'),
    get: (id: number) => fetchAPI(`/api/documents/${id}`),
    upload: async (file: File, docType: string, shipmentId?: number) => {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('doc_type', docType);
      if (shipmentId) {
        formData.append('shipment_id', shipmentId.toString());
      }

      const response = await fetch(`${API_BASE}/api/documents/upload`, {
        method: 'POST',
        body: formData,
        // Don't set Content-Type header; fetch sets it automatically with the multipart boundary
      });

      if (!response.ok) {
        const errBody = await response.json().catch(() => ({}));
        throw new Error(errBody.detail || 'Failed to upload document');
      }

      return response.json();
    },
    generate: (shipmentId: number, docType: string) => fetchAPI('/api/documents/generate', {
      method: 'POST',
      body: JSON.stringify({ shipment_id: shipmentId, doc_type: docType }),
    }),
  },

  // Financials
  finance: {
    list: () => fetchAPI('/api/finance/entries'),
    getCashflow: () => fetchAPI('/api/finance/cashflow'),
    markPaid: (id: number) => fetchAPI(`/api/finance/entries/${id}/pay`, {
      method: 'PUT',
    }),
  },

  // Insights
  insights: {
    list: () => fetchAPI('/api/insights'),
  },

  // Chat Assistant
  assistant: {
    listSessions: () => fetchAPI('/api/assistant/sessions'),
    chatSync: (message: string, sessionId?: string) => fetchAPI('/api/assistant/chat/sync', {
      method: 'POST',
      body: JSON.stringify({ message, session_id: sessionId }),
    }),
    // SSE Stream
    chatStream: (
      message: string,
      sessionId: string | null,
      onToken: (token: string) => void,
      onComplete: (fullMessage: string, finalSessionId: string) => void,
      onError: (err: any) => void
    ) => {
      let isCompleted = false;
      const abortController = new AbortController();

      fetch(`${API_BASE}/api/assistant/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message, session_id: sessionId }),
        signal: abortController.signal,
      })
        .then(async (response) => {
          if (!response.ok) {
            throw new Error(`SSE Connection failed: ${response.status}`);
          }

          const reader = response.body?.getReader();
          const decoder = new TextDecoder('utf-8');
          if (!reader) throw new Error('Readable stream not supported');

          let buffer = '';
          let fullText = '';
          let returnedSessionId = sessionId || '';

          while (true) {
            const { value, done } = await reader.read();
            if (done) break;

            const chunk = decoder.decode(value, { stream: true });
            buffer += chunk;

            // Process SSE protocol
            const lines = buffer.split('\n');
            // Keep the last partial line in buffer
            buffer = lines.pop() || '';

            for (const line of lines) {
              const trimmed = line.trim();
              if (!trimmed) continue;

              if (trimmed.startsWith('data:')) {
                const dataContent = trimmed.substring(5).trim();
                
                // SSE stream might return simple tokens or JSON objects
                try {
                  // If backend wraps SSE in json, parse it
                  const parsed = JSON.parse(dataContent);
                  
                  if (parsed.event === 'token' || parsed.token) {
                    const token = parsed.token || parsed.text || '';
                    fullText += token;
                    onToken(token);
                  } else if (parsed.event === 'complete' || parsed.complete) {
                    isCompleted = true;
                    if (parsed.session_id) returnedSessionId = parsed.session_id;
                    onComplete(parsed.text || fullText, returnedSessionId);
                  }
                } catch {
                  // Fallback: treat raw data content as token
                  fullText += dataContent;
                  onToken(dataContent);
                }
              }
            }
          }

          if (!isCompleted) {
            onComplete(fullText, returnedSessionId);
          }
        })
        .catch((err) => {
          if (err.name !== 'AbortError') {
            onError(err);
          }
        });

      return () => {
        abortController.abort();
      };
    },
  },
};
