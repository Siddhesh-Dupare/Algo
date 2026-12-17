"use client";

import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import SignInForm from "../auth/forms/SignInForm";
import SignUpForm from "../auth/forms/SignUpForm";
import ThemeToggler from "../theme-toggler/ThemeToggler";
import HeaderNavigation from "./HeaderNavigation";

export default function Header() {
  return (
    <div className="mx-5 my-2 flex justify-between items-center">
      <HeaderNavigation />

      <div className="flex justify-center items-center gap-2">
        <div className="flex gap-4">
          <Dialog>
            <DialogTrigger
              render={
                <Button
                  className="cursor-pointer rounded-full"
                  variant="outline"
                >
                  Sign up
                </Button>
              }
            />
            <DialogContent className="sm:max-w-sm">
              <DialogHeader>
                <DialogTitle>Create your account</DialogTitle>
                <DialogDescription>
                  Enter your details to create an AlgoLens account.
                </DialogDescription>
              </DialogHeader>
              <SignUpForm />
            </DialogContent>
          </Dialog>
          <Dialog>
            <DialogTrigger
              render={
                <Button
                  className="cursor-pointer rounded-full"
                  variant="outline"
                >
                  Sign in
                </Button>
              }
            />
            <DialogContent className="sm:max-w-sm">
              <DialogHeader>
                <DialogTitle>Welcome back</DialogTitle>
                <DialogDescription>
                  Sign in to your AlgoLens account.
                </DialogDescription>
              </DialogHeader>
              <SignInForm />
            </DialogContent>
          </Dialog>
        </div>
        <Separator orientation="vertical" className="h-7 bg-secondary" />
        <ThemeToggler />
      </div>
    </div>
  );
}
