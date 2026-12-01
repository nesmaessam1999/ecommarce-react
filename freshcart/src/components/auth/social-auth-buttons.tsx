type SocialAuthButtonsProps = {
  mode: "signin" | "signup";
};

const providers = [
  { icon: "G", iconClass: "text-red-500", name: "Google" },
  { icon: "f", iconClass: "text-blue-600", name: "Facebook" },
];

export function SocialAuthButtons({ mode }: SocialAuthButtonsProps) {
  return (
    <div className="grid gap-3">
      {providers.map((provider) => {
        const label =
          mode === "signin"
            ? `Continue with ${provider.name}`
            : `Sign up with ${provider.name}`;

        return (
          <button
            aria-label={label}
            className="flex min-h-11 w-full items-center justify-center gap-3 rounded-xl border-2 border-gray-200 px-4 py-2.5 text-sm font-medium text-slate-800 transition-colors hover:border-brand-300 hover:bg-brand-50"
            key={provider.name}
            type="button"
          >
            <span
              aria-hidden="true"
              className={`text-base font-bold ${provider.iconClass}`}
            >
              {provider.icon}
            </span>
            {mode === "signin" ? label : provider.name}
          </button>
        );
      })}
    </div>
  );
}
