import  { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import CountrySelect from "../components/CountrySelect";
import { toast } from "react-toastify";
import { useAuthStore } from "../store/useAuthStore";
import { type Country } from "../types";

// This data should ideally live in a shared file if used elsewhere.
const countries: Country[] = [
  { name: "India", code: "IN", dial_code: "+91" },
  { name: "United States", code: "US", dial_code: "+1" },
  { name: "United Kingdom", code: "GB", dial_code: "+44" },
];

const PhoneSchema = z.object({
  countryCode: z.string().min(1, "Select country code"),
  phone: z
    .string()
    .min(6, "Phone number too short")
    .max(15, "Phone number too long")
    .regex(/^[0-9]+$/, "Only digits allowed"),
});

type PhoneForm = z.infer<typeof PhoneSchema>;

const OTPSchema = z.object({
  otp: z
    .string()
    .length(6, "OTP must be 6 digits")
    .regex(/^[0-9]+$/, "Only digits"),
});

type OTPForm = z.infer<typeof OTPSchema>;

export default function LoginPage() {
  const login = useAuthStore((s) => s.login);
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [generatedOTP, setGeneratedOTP] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [phoneFull, setPhoneFull] = useState<string>("");

  // Phone form
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<PhoneForm>({
    resolver: zodResolver(PhoneSchema),
    defaultValues: { countryCode: countries[0].dial_code, phone: "" },
  });

  // OTP form
  const {
    register: registerOtp,
    handleSubmit: handleSubmitOtp,
    formState: { errors: otpErrors },
  } = useForm<OTPForm>({
    resolver: zodResolver(OTPSchema),
    defaultValues: { otp: "" },
  });

  const onSendOtp = (data: PhoneForm) => {
    setSending(true);
    setPhoneFull(`${data.countryCode}${data.phone}`);
    // simulate network delay
    setTimeout(() => {
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      setGeneratedOTP(otp);
      setStep("otp");
      setSending(false);
      toast.success(`OTP sent to ${data.countryCode}${data.phone} (simulated)`);
      // For dev convenience log the OTP — in real app never do this
      
      console.info("Simulated OTP:", otp);
    }, 1200);
  };

  const onVerifyOtp = (data: OTPForm) => {
    // simulate verification delay & throttling
    setSending(true);
    setTimeout(() => {
      setSending(false);
      if (data.otp === generatedOTP) {
        // success!
        login(phoneFull || "unknown");
        toast.success("Login successful");
      } else {
        toast.error("Invalid OTP. Try again.");
      }
    }, 900);
  };

  return (
    <div className="max-w-md mx-auto mt-20 p-6 bg-white dark:bg-gray-800 rounded shadow">
      <h2 className="text-2xl font-semibold mb-4">Sign in with OTP</h2>

      {step === "phone" && (
        <form onSubmit={handleSubmit(onSendOtp)} className="space-y-4">
          <div>
            <label className="block text-sm mb-1">Country Code</label>
            <Controller
              name="countryCode"
              control={control}
              render={({ field }) => (
                <CountrySelect
                  countries={countries}
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
            {errors.countryCode && <p className="text-red-500 text-sm">{errors.countryCode.message}</p>}
          </div>

          <div>
            <label className="block text-sm mb-1">Phone number</label>
            <input
              {...register("phone")}
              placeholder="e.g. 9876543210"
              className="w-full p-2 border rounded bg-white dark:bg-gray-700"
            />
            {errors.phone && <p className="text-red-500 text-sm">{errors.phone.message}</p>}
          </div>

          <button
            type="submit"
            disabled={sending}
            className="w-full py-2 rounded bg-indigo-600 text-white disabled:opacity-60"
          >
            {sending ? "Sending..." : "Send OTP"}
          </button>
        </form>
      )}

      {step === "otp" && (
        <div>
          <p className="text-sm mb-3">Enter the 6-digit OTP sent to <strong>{phoneFull}</strong></p>

          <form onSubmit={handleSubmitOtp(onVerifyOtp)} className="space-y-4">
            <div>
              <input
                {...registerOtp("otp")}
                placeholder="Enter OTP"
                className="w-full p-2 border rounded bg-white dark:bg-gray-700 text-lg letter-spacing"
              />
              {otpErrors.otp && <p className="text-red-500 text-sm">{otpErrors.otp.message}</p>}
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 py-2 rounded bg-green-600 text-white"
                disabled={sending}
              >
                {sending ? "Verifying..." : "Verify & Sign in"}
              </button>

              <button
                type="button"
                className="px-4 py-2 rounded border"
                onClick={() => {
                  // go back to phone entry
                  setStep("phone");
                  setGeneratedOTP(null);
                }}
              >
                Change
              </button>
            </div>

            <div>
              <button
                type="button"
                className="text-sm underline"
                onClick={() => {
                  // resend OTP simulation
                  setSending(true);
                  setTimeout(() => {
                    const otp = Math.floor(100000 + Math.random() * 900000).toString();
                    setGeneratedOTP(otp);
                    setSending(false);
                    toast.info(`OTP resent to ${phoneFull} (simulated)`);
                   
                    console.info("Resent simulated OTP:", otp);
                  }, 900);
                }}
              >
                Resend OTP
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
