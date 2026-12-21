import type { Metadata } from "next";
import { AuthBrand } from "@/components/auth/auth-brand";
import { AuthVisual } from "@/components/auth/auth-visual";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Register | KrishiHaat",
  description:
    "Create a KrishiHaat account to pre-order fresh harvest batches or publish your own as an operator.",
};

export default function RegisterPage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl items-center justify-center px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="grid w-full overflow-hidden rounded-2xl border border-border bg-card shadow-[0_16px_48px_-16px_rgba(20,83,45,0.35)] lg:grid-cols-[1fr_1.05fr]">
        <AuthVisual
          imageSrc="/images/benefits-farmers.jpg"
          imageAlt="Ripe fruit ripening on the branch of a sunlit orchard tree"
          tagline="Join a marketplace that puts farmers and buyers on the same side."
        />
        <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-10">
          <AuthBrand />
          <h1 className="mt-6 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Create your account
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
            Reserve fresh harvest batches before they reach the market — or
            publish and manage your own batches as an operator.
          </p>
          <RegisterForm />
        </div>
      </div>
    </div>
  );
}
