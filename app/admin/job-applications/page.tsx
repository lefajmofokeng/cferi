import { createClient } from "@/lib/supabase/server";
import Link from "next/link";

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

const statusStyles: Record<string, string> = {
  new: "bg-gray-100 text-gray-600",
  reviewing: "bg-yellow-100 text-yellow-700",
  shortlisted: "bg-blue-100 text-blue-700",
  rejected: "bg-red-100 text-red-700",
  hired: "bg-green-100 text-green-700",
};

export default async function AdminJobApplicationsPage() {
  const supabase = await createClient();

  const { data: applications, error } = await supabase
    .from("job_applications")
    .select("id, full_name, job_title, birth_date, status, submitted_at")
    .order("submitted_at", { ascending: false });

  if (error) {
    return (
      <main className="px-8 py-8">
        <p className="text-red-600">Failed to load job applications: {error.message}</p>
      </main>
    );
  }

  return (
    <main className="px-8 py-8">
      <h1 className="text-2xl font-semibold mb-6">Job Applications</h1>

      {applications.length === 0 ? (
        <p className="text-gray-500">No job applications yet.</p>
      ) : (
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="text-left border-b border-gray-200 text-gray-500">
              <th className="py-2 pr-4">Applicant</th>
              <th className="py-2 pr-4">Job</th>
              <th className="py-2 pr-4">Age</th>
              <th className="py-2 pr-4">Status</th>
              <th className="py-2 pr-4">Submitted</th>
              <th className="py-2 pr-4"></th>
            </tr>
          </thead>
          <tbody>
            {applications.map((app) => (
              <tr key={app.id} className="border-b border-gray-100">
                <td className="py-3 pr-4">{app.full_name}</td>
                <td className="py-3 pr-4 text-gray-600">{app.job_title}</td>
                <td className="py-3 pr-4 text-gray-600">{calculateAge(app.birth_date)}</td>
                <td className="py-3 pr-4">
                  <span
                    className={`px-2 py-1 rounded text-xs ${
                      statusStyles[app.status] ?? "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {app.status}
                  </span>
                </td>
                <td className="py-3 pr-4 text-gray-500">
                  {new Date(app.submitted_at).toLocaleDateString()}
                </td>
                <td className="py-3 pr-4">
                  <Link
                    href={`/admin/job-applications/${app.id}`}
                    className="text-blue-600 hover:underline"
                  >
                    View
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}