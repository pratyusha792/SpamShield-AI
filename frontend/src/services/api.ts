
export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Analysis {
  id: string;
  subject: string;
  content: string;
  classification: "SPAM" | "NOT SPAM";
  spam_probability: number;
  risk_level: "Low" | "Medium" | "High";
  suspicious_phrases: string[];
  urls: string[];
  suspicious_urls: string[];
  reasons: string[];
  explanation: string;
  engine: string;
  created_at: string;
}

export interface Stats {
  total: number;
  spam: number;
  not_spam: number;
  spam_rate: number;
  daily: {
    date: string;
    spam: number;
    not_spam: number;
  }[];
  recent: Analysis[];
}

const KEY = "spamshield_token";

export const tokenStore = {
  get: () => localStorage.getItem(KEY),
  set: (token: string) => localStorage.setItem(KEY, token),
  clear: () => localStorage.removeItem(KEY),
};

async function req<T>(
  path: string,
  opts: RequestInit = {}
): Promise<T> {
  const token = tokenStore.get();

  let res: Response;

  try {
    res = await fetch(`/api${path}`, {
      ...opts,
      headers: {
        "Content-Type": "application/json",
        ...(token
          ? { Authorization: `Bearer ${token}` }
          : {}),
        ...opts.headers,
      },
    });
  } catch {
    throw new Error(
      "Cannot reach the server. Is the backend running on port 8001?"
    );
  }

  if (!res.ok) {
    let message = `Request failed (${res.status})`;

    try {
      const data = await res.json();
      const detail = data.detail;

      if (typeof detail === "string") {
        message = detail;
      } else if (Array.isArray(detail)) {
        message = detail
          .map((error: { msg: string }) =>
            error.msg.replace("Value error, ", "")
          )
          .join("; ");
      }
    } catch {
      // Ignore errors while parsing the error response.
    }

    if (res.status === 401 && token) {
      tokenStore.clear();
      window.dispatchEvent(new Event("auth-expired"));
    }

    throw new Error(message);
  }

  return res.json();
}

const post = <T,>(path: string, body: unknown) =>
  req<T>(path, {
    method: "POST",
    body: JSON.stringify(body),
  });

export const api = {
  signup: (body: {
    name: string;
    email: string;
    password: string;
  }) =>
    post<{ access_token: string; user: User }>(
      "/auth/signup",
      body
    ),

  login: (body: {
    email: string;
    password: string;
  }) =>
    post<{ access_token: string; user: User }>(
      "/auth/login",
      body
    ),

  me: () => req<User>("/auth/me"),

  analyze: (body: {
    subject: string;
    content: string;
  }) => post<Analysis>("/analyze", body),

  history: () => req<Analysis[]>("/history"),

  clearHistory: () =>
    req<{ deleted: number }>("/history", {
      method: "DELETE",
    }),

  stats: () => req<Stats>("/stats"),
};
