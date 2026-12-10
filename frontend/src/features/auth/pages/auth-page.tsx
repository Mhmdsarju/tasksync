import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Layers3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/stores/auth.store";
import { queryClient } from "@/lib/query-client";
import { errorMessage } from "@/utils/error.utils";
import { login, register } from "../api/auth.api";
import { authSchema, registerSchema } from "../schemas/auth.schema";
import type { IRegisterData } from "../types/auth.types";


export function AuthPage({ signup = false }: { signup?: boolean }) {

  const navigate = useNavigate();

  const form = useForm<IRegisterData>({
    resolver: zodResolver(signup ? registerSchema : authSchema),
    defaultValues: { name: "", email: "", password: "" },
  });

  const mutation = useMutation({
    mutationFn: (data: IRegisterData) =>
      signup ? register(data) : login({ email: data.email, password: data.password }),
    onSuccess: (data) => {
      queryClient.clear();
      useAuthStore.getState().setAuth(data);
      toast.success(signup ? "Account created" : "Welcome back");
      navigate("/dashboard", { replace: true });
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  return (

    <main className="auth-screen">
      <section className="auth-card">
        <div className="brand">
          <Layers3 /> TaskSync
        </div>
        <p className="eyebrow">YOUR WORK, IN SYNC</p>
        <h1>{signup ? "Create your account" : "Welcome back"}</h1>
        <p className="muted">
          {signup ? "Make space for your best work." : "Sign in to manage your tasks."}
        </p>
        <form
          onSubmit={form.handleSubmit((data) => mutation.mutate(data))}
          className="form-stack"
          noValidate
        >
          {signup && (
            <label>
              Name
              <input autoComplete="name" {...form.register("name")} />
              <small>{form.formState.errors.name?.message}</small>
            </label>
          )}
          <label>
            Email
            <input type="email" autoComplete="email" {...form.register("email")} />
            <small>{form.formState.errors.email?.message}</small>
          </label>
          <label>
            Password
            <input
              type="password"
              autoComplete={signup ? "new-password" : "current-password"}
              {...form.register("password")}
            />
            <small>{form.formState.errors.password?.message}</small>
          </label>
          <Button type="submit" disabled={mutation.isPending}>
            {mutation.isPending ? "Please wait…" : signup ? "Create account" : "Sign in"}
          </Button>
        </form>
        <p className="muted">
          {signup ? "Already registered? " : "New to TaskSync? "}
          <Link className="text-link" to={signup ? "/login" : "/register"}>
            {signup ? "Sign in" : "Create account"}
          </Link>
        </p>
      </section>
    </main>
  );
}
