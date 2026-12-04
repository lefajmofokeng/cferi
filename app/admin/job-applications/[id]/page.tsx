"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Answer = { question: string; answer: string };

type JobApplication = {
  full_name: string;
  email: string;
  phone: string | null;
  birth_date: string;
  address: string | null;
  cover_letter: string | null;
  cv_url: string | null;
  job_title: string;
  answers: Answer[] | null;
  status: string;
  reviewer_notes: string | null;
  submitted_at: string;
  gender: string | null;
};

function calculateAge(birthDate: string): number {
  const [year, month, day] = birthDate.split("-").map(Number);
  const today = new Date();
  let age = today.getFullYear() - year;
  const hadBirthdayThisYear =
    today.getMonth() + 1 > month ||
    (today.getMonth() + 1 === month && today.getDate() >= day);
  if (!hadBirthdayThisYear) age--;
  return age;
}

export default function JobApplicationDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [application, setApplication] = useState<JobApplication | null>(null);
  const [status, setStatus] = useState("new");
  const [reviewerNotes, setReviewerNotes] = useState("");
  const [cvLink, setCvLink] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("job_applications")
        .select(
          "full_name, email, phone, birth_date, address, cover_letter, cv_url, job_title, answers, status, reviewer_notes, submitted_at, gender"
        )
        .eq("id", params.id)
        .single();

      if (error || !data) {
        setError(error?.message ?? "Application not found.");
        setLoading(false);
        return;
      }

      setApplication(data as JobApplication);
      setStatus(data.status);
      setReviewerNotes(data.reviewer_notes ?? "");

      // Private bucket: generate a temporary link (valid 1 hour) for the CV.
      if (data.cv_url) {
        const { data: signed } = await supabase.storage
          .from("job-cvs")
          .createSignedUrl(data.cv_url, 3600);
        if (signed) setCvLink(signed.signedUrl);
      }

      setLoading(false);
    }
    load();
  }, [params.id]);

  async function handleSave() {
    setSaving(true);
    setError("");

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { error } = await supabase
      .from("job_applications")
      .update({
        status,
        reviewer_notes: reviewerNotes,
        reviewed_by: user?.id ?? null,
      })
      .eq("id", params.id);

    if (error) {
      setError(error.message);
      setSaving(false);
      return;
    }

    router.push("/admin/job-applications");
    router.refresh();
  }

  if (loading) {
    return <main className="px-8 py-8">Loading...</main>;
  }

  if (!application) {
    return (
      <main className="px-8 py-8">
        <p className="text-red-600">{error || "Application not found."}</p>
      </main>
    );
  }

  return (
    <main className="px-8 py-8 max-w-2xl">
      <h1 className="text-2xl font-semibold mb-1">{application.full_name}</h1>
      <p className="text-sm text-gray-500 mb-6">
        Applied for {application.job_title}
      </p>

      <div className="space-y-1 mb-6 text-sm text-gray-700">
        <p><strong>Email:</strong> {application.email}</p>
        {application.phone && <p><strong>Phone:</strong> {application.phone}</p>}
        <p>
          <strong>Date of Birth:</strong>{" "}
          {new Date(`${application.birth_date}T00:00:00`).toLocaleDateString()} (
          {calculateAge(application.birth_date)} years old)
        </p>
        {application.gender && (
        <p className="capitalize">
            <strong>Gender:</strong> {application.gender.replace(/_/g, " ")}
        </p>
        )}
        {application.address && (
          <p className="whitespace-pre-wrap">
            <strong>Address:</strong> {application.address}
          </p>
        )}
        <p>
          <strong>Submitted:</strong>{" "}
          {new Date(application.submitted_at).toLocaleString()}
        </p>
      </div>

      {application.answers && application.answers.length > 0 && (
        <div className="mb-6">
          <h2 className="text-sm font-medium mb-2">Screening Answers</h2>
          <ul className="space-y-1 text-sm text-gray-700">
            {application.answers.map((a, i) => (
              <li key={i}>
                <span className="text-gray-500">{a.question}</span>{" "}
                <strong>{a.answer}</strong>
              </li>
            ))}
          </ul>
        </div>
      )}

      {application.cover_letter && (
        <div className="mb-6">
          <h2 className="text-sm font-medium mb-1">Cover Letter</h2>
          <p className="text-gray-700 whitespace-pre-wrap text-sm">
            {application.cover_letter}
          </p>
        </div>
      )}

      <div className="mb-6">
        <h2 className="text-sm font-medium mb-1">CV</h2>
        {cvLink ? (
          <a
            href={cvLink}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:underline text-sm"
          >
            Open CV
          </a>
        ) : (
          <p className="text-gray-500 text-sm">No CV available.</p>
        )}
      </div>

      <div className="mb-4">
        <label className="block text-sm font-medium mb-1">Status</label>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="w-full border border-gray-300 rounded px-3 py-2"
        >
          <option value="new">New</option>
          <option value="reviewing">Reviewing</option>
          <option value="shortlisted">Shortlisted</option>
          <option value="rejected">Rejected</option>
          <option value="hired">Hired</option>
        </select>
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium mb-1">Reviewer Notes</label>
        <textarea
          rows={4}
          value={reviewerNotes}
          onChange={(e) => setReviewerNotes(e.target.value)}
          className="w-full border border-gray-300 rounded px-3 py-2"
        />
      </div>

      <button
        onClick={handleSave}
        disabled={saving}
        className="bg-black text-white px-6 py-3 rounded hover:opacity-90 disabled:opacity-50"
      >
        {saving ? "Saving..." : "Save"}
      </button>

      {error && <p className="text-red-600 text-sm mt-3">{error}</p>}
    </main>
  );
}