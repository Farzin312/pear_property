// app/dashboard/messages/page.tsx
import { getUserOrRedirect } from "@/lib/auth/guard";
import { getConversationsForUser } from "@/app/data/dashboard";
import ConversationList from "@/components/dashboard/ConversationList";
import MessageWindowClient from "@/components/dashboard/MessageWindowClient";

export const metadata = { title: "Messages | Property Pear" };

export default async function MessagesPage({
  searchParams,
}: {
  // Next 15 / React 19: searchParams is async
  searchParams: Promise<{ conversation?: string }>;
}) {
  const [user, items, params] = await Promise.all([
    getUserOrRedirect(),
    // Keep list fast; server-rendered for immediate paint
    getConversationsForUser((await getUserOrRedirect()).id).catch(() => []),
    searchParams,
  ]);

  // When there are no conversations, we won’t try to render the message window.
  const activeId =
    typeof params?.conversation === "string" && params.conversation
      ? params.conversation
      : items[0]?.conversation.conversation_id ?? null;

  return (
    <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
      <header className="lg:col-span-2">
        <section className="relative overflow-hidden rounded-2xl border border-black/10 bg-white p-6 shadow-sm">
          <h1 className="text-2xl font-semibold text-[#0F172A]">
            Your messages
          </h1>
          <p className="text-sm text-[#475569]">
            See your ongoing conversations.
          </p>
        </section>
      </header>

      <aside className="max-h-[calc(100vh-12rem)] overflow-auto rounded-2xl border border-black/10 bg-white shadow-sm">
        <ConversationList
          items={items}
          activeId={activeId ?? undefined}
          linkTo="/dashboard/messages"
          loadingFallbackCount={items.length ? 0 : 6}
        />
      </aside>

      <section className="rounded-2xl border border-black/10 bg-white shadow-sm overflow-hidden min-h-[60vh]">
        {activeId ? (
          <MessageWindowClient conversationId={activeId} selfUserId={user.id} />
        ) : (
          <div className="flex h-[60vh] flex-col items-center justify-center gap-3 p-8 text-center">
            <div className="size-12 rounded-full bg-slate-100" />
            <div className="text-base font-medium text-[#0F172A]">
              No conversation selected
            </div>
            <p className="max-w-sm text-sm text-[#475569]">
              Pick a conversation from the left to view messages. When someone
              contacts you about a listing, it will appear here.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
