
import { useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Eraser,
  RotateCcw,
  ScanSearch,
  Mail,
  MessageSquare,
} from "lucide-react";

import { api } from "../services/api";
import { AnalysisResult } from "../components/AnalysisResult";
import { Button, Card, ErrorBox } from "../components/ui";

type MessageType = "email" | "sms";

export default function Detector() {
  const qc = useQueryClient();

  const [mode, setMode] = useState<MessageType>("email");
  const [subject, setSubject] = useState("");
  const [content, setContent] = useState("");
  const [formErr, setFormErr] = useState("");

  const m = useMutation({
    mutationFn: () =>
      api.analyze({
        subject: mode === "email" ? subject : "",
        content,
      }),

    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["stats"] });
      qc.invalidateQueries({ queryKey: ["history"] });
    },
  });

  const reset = () => {
    setSubject("");
    setContent("");
    setFormErr("");
    m.reset();
  };

  const changeMode = (newMode: MessageType) => {
    setMode(newMode);
    reset();
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();

    if (content.trim().length < 10) {
      return setFormErr(
        `Paste at least 10 characters of ${
          mode === "email" ? "email content" : "SMS message"
        }.`
      );
    }

    setFormErr("");
    m.mutate();
  };

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-3xl font-bold">Message detector</h1>

      <p className="text-slate-400 mt-1 mb-6">
        Analyse emails and SMS messages for potential spam.
      </p>

      {m.isPending ? (
        <Card className="relative overflow-hidden py-16 text-center">
          <div
            className="scan absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-transparent via-cyanx/20 to-transparent"
            style={{ animation: "scan 1.6s linear infinite" }}
          />

          <ScanSearch className="mx-auto size-10 text-cyanx" />

          <p className="mt-3 font-semibold text-white">
            Analyzing {mode === "email" ? "email" : "SMS"}…
          </p>

          <p className="text-sm text-slate-400">
            Checking message patterns and extracting URLs
          </p>
        </Card>
      ) : m.data ? (
        <div className="space-y-4">
          <AnalysisResult a={m.data} />

          <Button onClick={reset}>
            <RotateCcw className="size-4" />
            Analyze another {mode === "email" ? "email" : "message"}
          </Button>
        </div>
      ) : (
        <Card>
          <form onSubmit={submit} className="space-y-4">
            {(formErr || m.error) && (
              <ErrorBox
                msg={formErr || (m.error as Error).message}
              />
            )}

            <div>
              <p className="block text-sm font-medium mb-2">
                Select message type
              </p>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => changeMode("email")}
                  className={`flex items-center justify-center gap-2 rounded-xl border p-3 text-sm font-medium transition ${
                    mode === "email"
                      ? "border-cyanx bg-cyanx/15 text-cyanx"
                      : "border-white/10 text-slate-400 hover:bg-white/5"
                  }`}
                >
                  <Mail className="size-4" />
                  Email
                </button>

                <button
                  type="button"
                  onClick={() => changeMode("sms")}
                  className={`flex items-center justify-center gap-2 rounded-xl border p-3 text-sm font-medium transition ${
                    mode === "sms"
                      ? "border-cyanx bg-cyanx/15 text-cyanx"
                      : "border-white/10 text-slate-400 hover:bg-white/5"
                  }`}
                >
                  <MessageSquare className="size-4" />
                  SMS
                </button>
              </div>
            </div>

            {mode === "email" && (
              <label className="block text-sm font-medium">
                Subject

                <input
                  className="field mt-1.5"
                  value={subject}
                  maxLength={300}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g. Your account has been suspended"
                />
              </label>
            )}

            <label className="block text-sm font-medium">
              {mode === "email" ? "Email content" : "SMS message"}

              <textarea
                className="field mt-1.5 min-h-64 resize-y"
                value={content}
                maxLength={50000}
                onChange={(e) => setContent(e.target.value)}
                placeholder={
                  mode === "email"
                    ? "Paste the full email body here…"
                    : "Paste the SMS message here…"
                }
              />
            </label>

            <div className="flex flex-wrap gap-3">
              <Button type="submit">
                <ScanSearch className="size-4" />
                Analyze {mode === "email" ? "email" : "SMS"}
              </Button>

              <Button
                type="button"
                variant="ghost"
                onClick={reset}
              >
                <Eraser className="size-4" />
                Clear
              </Button>

              <span className="ml-auto self-center text-xs text-slate-500">
                {content.length.toLocaleString()} / 50,000
              </span>
            </div>
          </form>
        </Card>
      )}
    </div>
  );
}
