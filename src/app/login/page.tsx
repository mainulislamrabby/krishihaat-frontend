import type { Metadata } from "next";
import { AuthBrand } from "@/components/auth/auth-brand";
import { AuthVisual } from "@/components/auth/auth-visual";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Login | KrishiHaat",
  description:
    "Sign in to your KrishiHaat account to manage harvest pre-orders and reserved batches.",
};

export default function LoginPage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl items-center justify-center px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="grid w-full overflow-hidden rounded-2xl border border-border bg-card shadow-[0_16px_48px_-16px_rgba(20,83,45,0.35)] lg:grid-cols-[1fr_1.05fr]">
        <AuthVisual
          imageSrc="/images/hero-harvest.jpg"
          imageAlt="Farmer driving a tractor across a freshly ploughed field"
          tagline="Fresh from the farm, straight to your home."
        />
        <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-10">
          <AuthBrand />
          <h1 className="mt-6 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Welcome back
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
            Log in to manage your pre-orders and keep track of the harvest
            batches you love.
          </p>
          <LoginForm />
        </div>
      </div>
    </div>
  );
}
