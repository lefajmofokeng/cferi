"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import "./FeedbackWidget.css";

interface FeedbackWidgetProps {
  id?: string;
  fullBleed?: boolean;
}

export default function FeedbackWidget({
  id = "feedback-widget",
  fullBleed = true,
}: FeedbackWidgetProps) {
  const pathname = usePathname();
  const [step, setStep] = useState<"question" | "comment" | "done">("question");
  const [isHelpful, setIsHelpful] = useState<boolean | null>(null);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const sectionClass = fullBleed
    ? "feedback-widget feedback-widget--fullbleed"
    : "feedback-widget";

  function handleAnswer(helpful: boolean) {
    setIsHelpful(helpful);
    setStep("comment");
  }

  async function handleSubmitComment() {
    setSubmitting(true);

    const supabase = createClient();
    await supabase.from("site_feedback").insert({
      page_url: pathname,
      is_helpful: isHelpful,
      comment: comment.trim() || null,
    });

    setSubmitting(false);
    setStep("done");
  }

  if (step === "done") {
    return (
      <section id={id} className={sectionClass} aria-label="Page feedback">
        <div className="feedback-widget__inner feedback-widget__inner--done">
          <p className="feedback-widget__title">Thanks for your feedback.</p>
        </div>
      </section>
    );
  }

  if (step === "comment") {
    return (
      <section id={id} className={sectionClass} aria-label="Page feedback comment">
        <div className="feedback-widget__inner feedback-widget__inner--row feedback-widget__inner--comment">
          <div className="feedback-widget__info">
            <p className="feedback-widget__title">
              Please share any comments or feedback about your experience on this page.
            </p>
            <p className="feedback-widget__description">
              Don&apos;t disclose any personal, commercially sensitive, or confidential information.
            </p>
          </div>
          <div className="feedback-widget__form-group">
            <label htmlFor={`${id}-comment`} className="feedback-widget__sr-only">
              Additional feedback comments
            </label>
            <textarea
              id={`${id}-comment`}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={3}
              placeholder="Write your feedback here..."
              className="feedback-widget__textarea"
            />
            <button
              type="button"
              onClick={handleSubmitComment}
              disabled={submitting}
              className="feedback-widget__button"
            >
              {submitting ? "Submitting..." : "Submit"}
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id={id} className={sectionClass} aria-label="Was this page helpful">
      <div className="feedback-widget__inner feedback-widget__inner--row">
        <div className="feedback-widget__info">
          <p className="feedback-widget__title">
            Did you find what you were looking for today?
          </p>
          <p className="feedback-widget__description">
            Let us know so we can improve the quality of the content on our pages.
          </p>
        </div>
        <div className="feedback-widget__button-group">
          <button
            type="button"
            onClick={() => handleAnswer(true)}
            className="feedback-widget__button"
          >
            Yes 👍
          </button>
          <button
            type="button"
            onClick={() => handleAnswer(false)}
            className="feedback-widget__button"
          >
            No 👎
          </button>
        </div>
      </div>
    </section>
  );
}