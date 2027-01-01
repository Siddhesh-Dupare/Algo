import OtpPage from "@/components/pages/auth/input-otp/OtpPage";

export default async function OTP({
  searchParams,
}: {
  searchParams: Promise<{ email?: string | string[] }>;
}) {
  const params = await searchParams;
  const email = Array.isArray(params.email) ? params.email[0] : params.email;

  return <OtpPage email={email} />;
}
