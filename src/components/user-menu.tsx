import { signOut } from "@/app/actions";
import { getUser } from "@/lib/supabase/server";

export async function UserMenu() {
  const user = await getUser();
  if (!user) return null;

  const meta = user.user_metadata ?? {};
  const name: string = meta.full_name ?? meta.name ?? user.email ?? "";
  const avatar: string | undefined = meta.avatar_url ?? meta.picture;

  return (
    <div className="ml-auto flex items-center gap-3">
      {avatar ? (
        // eslint-disable-next-line @next/next/no-img-element -- Google avatar, tiny and already sized
        <img
          src={avatar}
          alt=""
          title={name}
          width={32}
          height={32}
          referrerPolicy="no-referrer"
          className="size-8 rounded-full ring-1 ring-border"
        />
      ) : (
        <span title={name} className="flex size-8 items-center justify-center rounded-full bg-surface-2 text-sm font-medium">
          {name.charAt(0).toUpperCase()}
        </span>
      )}
      <form action={signOut}>
        <button className="text-sm text-muted hover:text-foreground">Sign out</button>
      </form>
    </div>
  );
}
