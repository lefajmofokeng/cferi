"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Question = {
  id: string;
  question: string;
  options: string[];
};

const MAX_CV_SIZE = 10 * 1024 * 1024;

export default function JobApplicationForm({
  jobId,
  jobTitle,
}: {
  jobId: string;
  jobTitle: string;
}) {
  const [checking, setChecking] = useState(true);
  const [isOpen, setIsOpen] = useState(false);
  const [questions, setQuestions] = useState<Question[]>([]);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [address, setAddress] = useState("");
  const [coverLetter, setCoverLetter] = useState("");
  const [cv, setCv] = useState<File | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const [gender, setGender] = useState("");

  useEffect(() => {
    async function load() {
      const supabase = createClient();

      const { data: setting } = await supabase
        .from("site_settings")
        .select("value")
        .eq("key", "job_applications_open")
        .single();

      const open = setting?.value === true;
      setIsOpen(open);

      if (open) {
        const { data: qs } = await supabase
          .from("job_application_questions")
          .select("id, question, options")
          .eq("is_active", true)
          .order("sort_order", { ascending: true })
          .order("created_at", { ascending: true });
        setQuestions(qs ?? []);
      }
      setChecking(false);
    }
    load();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage("");

    if (!cv) {
      setErrorMessage("Please attach your CV.");
      return;
    }
    if (cv.size > MAX_CV_SIZE) {
      setErrorMessage("Your CV must be 10 MB or smaller.");
      return;
    }

    setStatus("submitting");
    const supabase = createClient();

    const safeName = cv.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const cvPath = `${Date.now()}-${safeName}`;

    const { error: uploadError } = await supabase.storage
      .from("job-cvs")
      .upload(cvPath, cv);

    if (uploadError) {
      setStatus("error");
      setErrorMessage(`CV upload failed: ${uploadError.message}`);
      return;
    }

    const { error } = await supabase.from("job_applications").insert({
      job_id: jobId,
      job_title: jobTitle,
      full_name: fullName.trim(),
      email: email.trim(),
      phone: phone.trim() || null,
      birth_date: birthDate,
      address: address.trim() || null,
      cover_letter: coverLetter.trim() || null,
      cv_url: cvPath,
      answers: questions.map((q) => ({
        question: q.question,
        answer: answers[q.id],
        gender,
      })),
    });

    if (error) {
      setStatus("error");
      setErrorMessage(
        "We couldn't submit your application. Online applications may have just closed. Please try again later."
      );
      return;
    }

    setStatus("success");
  }

  if (checking || !isOpen) return null;

  if (status === "success") {
    return (
      <div className="mt-10 border border-green-200 bg-green-50 rounded p-6">
        <p className="font-medium text-green-800">Application submitted</p>
        <p className="text-sm text-green-700 mt-1">
          Thank you for applying for {jobTitle}. Your application has been received.
        </p>
      </div>
    );
  }

  return (
    <section id="apply-online" className="mt-10 scroll-mt-24">
      <h2 className="text-xl font-medium mb-4">Apply online</h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Full Name</label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full border border-gray-300 rounded px-3 py-2"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border border-gray-300 rounded px-3 py-2"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Phone</label>
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full border border-gray-300 rounded px-3 py-2"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Date of Birth</label>
          <input
            type="date"
            required
            max={new Date().toISOString().split("T")[0]}
            value={birthDate}
            onChange={(e) => setBirthDate(e.target.value)}
            className="w-full border border-gray-300 rounded px-3 py-2"
          />
        </div>

        <fieldset>
        <legend className="block text-sm font-medium mb-1">Gender</legend>
        <div className="flex flex-wrap gap-4">
            {[
            { value: "male", label: "Male" },
            { value: "female", label: "Female" },
            { value: "other", label: "Other" },
            { value: "prefer_not_to_say", label: "Prefer not to say" },
            ].map((option) => (
            <label key={option.value} className="flex items-center gap-2 text-sm">
                <input
                type="radio"
                name="gender"
                value={option.value}
                required
                checked={gender === option.value}
                onChange={() => setGender(option.value)}
                />
                {option.label}
            </label>
            ))}
        </div>
        </fieldset>

        <div>
          <label className="block text-sm font-medium mb-1">Address</label>
          <textarea
            required
            rows={2}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full border border-gray-300 rounded px-3 py-2"
          />
        </div>

        {questions.map((q) => (
          <fieldset key={q.id}>
            <legend className="block text-sm font-medium mb-1">{q.question}</legend>
            <div className="flex flex-wrap gap-4">
              {q.options.map((option) => (
                <label key={option} className="flex items-center gap-2 text-sm">
                  <input
                    type="radio"
                    name={`question-${q.id}`}
                    value={option}
                    required
                    checked={answers[q.id] === option}
                    onChange={() =>
                      setAnswers((prev) => ({ ...prev, [q.id]: option }))
                    }
                  />
                  {option}
                </label>
              ))}
            </div>
          </fieldset>
        ))}

        <div>
          <label className="block text-sm font-medium mb-1">
            CV (PDF or Word, max 10 MB)
          </label>
          <input
            type="file"
            required
            accept=".pdf,.doc,.docx"
            onChange={(e) => setCv(e.target.files?.[0] ?? null)}
            className="w-full border border-gray-300 rounded px-3 py-2"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">
            Cover Letter (optional)
          </label>
          <textarea
            rows={5}
            value={coverLetter}
            onChange={(e) => setCoverLetter(e.target.value)}
            className="w-full border border-gray-300 rounded px-3 py-2"
          />
        </div>

        <button
          type="submit"
          disabled={status === "submitting"}
          className="bg-black text-white px-6 py-3 rounded hover:opacity-90 disabled:opacity-50"
        >
          {status === "submitting" ? "Submitting..." : "Submit Application"}
        </button>

        {errorMessage && <p className="text-red-600 text-sm">{errorMessage}</p>}
      </form>
    </section>
  );
}