import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';

import { Button } from '../../components/button/button';
import { ConfirmDialog } from '../../components/confirm-dialog/confirm-dialog';
import { button } from '../../components/recipes';
import { ChatFace, useChatSettings } from '../chat-context';
import { useAssistant } from './assistant-context';
import { FootButton } from './foot-button';

/** How often the page looks whether the person finished in the other tab, and for how long. */
const LOOK_MS = 2500;
const PATIENCE_MS = 600_000;

/** The person's permission for the assistant to work with their account, and how to ask for it. */
function useConsent() {
  const { assistant, person } = useAssistant();
  const [waiting, setWaiting] = useState(false);
  const consent = useQuery({
    ...assistant.consent(person),
    refetchInterval: (query) => (waiting && query.state.data?.granted === false ? LOOK_MS : false),
  });
  const granted = consent.data?.granted === true;
  // Stop looking once it is given, or when the sign-in's own time runs out.
  useEffect(() => {
    if (!waiting) {
      return;
    }
    const timer = window.setTimeout(
      () => {
        setWaiting(false);
      },
      granted ? 0 : PATIENCE_MS
    );
    return () => {
      window.clearTimeout(timer);
    };
  }, [waiting, granted]);
  const start = useMutation({
    mutationFn: async (tab: Window | null) => {
      if (!tab) {
        throw new Error('The browser did not open the other tab.');
      }
      try {
        tab.location.replace(await assistant.resources.startConsent());
      } catch (error) {
        tab.close();
        throw error;
      }
    },
    onSuccess: () => {
      setWaiting(true);
    },
  });
  return {
    consent,
    waiting,
    start,
    /** Asks for it in a tab opened by the press itself, so the browser accepts it, and with no way back to this one. */
    ask: () => {
      const tab = window.open('about:blank', '_blank');
      if (tab) {
        tab.opener = null;
      }
      start.mutate(tab);
    },
  };
}

/**
 * Asks the person's permission in the place of the chat, once: the sign-in opens in a tab of its own and the chat takes
 * its place back when it is given. A person whose role allows none goes straight to the chat. It waits before it shows,
 * so an answer that comes at once never flashes it.
 */
export function AssistantConsent({ children }: { children: ReactNode }): ReactNode {
  const { labels } = useChatSettings();
  const { consent, waiting, start, ask } = useConsent();
  if (consent.data && (consent.data.granted || !consent.data.needed)) {
    return children;
  }
  const failed = consent.isError || start.isError;
  let text = labels.consentText;
  if (waiting) {
    text = labels.consentWaiting;
  }
  if (start.isError) {
    text = labels.consentFailed;
  }
  if (consent.isError) {
    text = labels.unavailable;
  }
  return (
    <div
      className="ui-reveal-late grid h-full min-h-0 w-full flex-1 place-content-center justify-items-center overflow-y-auto px-6 py-10 text-center"
      aria-busy={consent.isPending}
    >
      <ChatFace alive className="size-16" />
      {consent.isPending ? (
        <p role="status" className="text-ink-2 mt-5 text-[16px]">
          {labels.consentOpening}
        </p>
      ) : (
        <>
          {/* While it is not known whether they gave it, nothing says it is missing. */}
          {!consent.isError && (
            <h2 className="title-serif mt-5 text-[28px] leading-tight">{labels.consentTitle}</h2>
          )}
          <p role="status" className="text-muted mt-2 max-w-sm text-[14px] leading-6 text-pretty">
            {text}
          </p>
          <Button
            className={`mt-6 ${button({ tone: 'ink', size: 'lg' })}`}
            loading={start.isPending}
            onClick={consent.isError ? () => void consent.refetch() : ask}
          >
            {failed || waiting ? labels.retry : labels.consentStart}
          </Button>
        </>
      )}
    </div>
  );
}

/**
 * The person's permission at the foot of the history, in words: given where the assistant works without it, and taken
 * back everywhere. As a bare icon beside the chat, taking it back read as signing out of the product.
 */
export function AssistantPermission() {
  const { assistant } = useAssistant();
  const permission = useConsent();
  const { granted, needed } = permission.consent.data ?? {};
  if (granted) {
    return <TakeBack />;
  }
  // A person whose role allows none has none to give, and one who is asked for it gives it where the chat goes.
  return needed && assistant.consents === 'offered' ? <Give {...permission} /> : null;
}

/** Offers what the assistant can do with it, and asks for it. */
function Give({ waiting, start, ask }: ReturnType<typeof useConsent>) {
  const { labels } = useChatSettings();
  const [asking, setAsking] = useState(false);
  let text = labels.consentOfferText;
  if (waiting) {
    text = labels.consentWaiting;
  }
  if (start.isError) {
    text = labels.consentFailed;
  }
  return (
    <>
      <FootButton
        icon="lock"
        onClick={() => {
          start.reset();
          setAsking(true);
        }}
      >
        {labels.consentOffer}
      </FootButton>
      <ConfirmDialog
        open={asking}
        title={labels.consentOffer}
        description={text}
        busy={start.isPending}
        confirmLabel={waiting || start.isError ? labels.retry : labels.consentStart}
        cancelLabel={labels.cancel}
        onCancel={() => {
          setAsking(false);
        }}
        onConfirm={ask}
      />
    </>
  );
}

function TakeBack() {
  const { assistant, person } = useAssistant();
  const { labels } = useChatSettings();
  const client = useQueryClient();
  const [asking, setAsking] = useState(false);
  const { queryKey } = assistant.consent(person);
  const end = useMutation({
    mutationFn: async () => {
      await assistant.resources.endConsent();
    },
    onSuccess: async () => {
      setAsking(false);
      await client.cancelQueries({ queryKey });
      client.setQueryData(queryKey, { granted: false, needed: true });
    },
  });
  return (
    <>
      <FootButton
        icon="lock"
        onClick={() => {
          end.reset();
          setAsking(true);
        }}
      >
        {labels.consentEnd}
      </FootButton>
      <ConfirmDialog
        open={asking}
        title={labels.consentEndTitle}
        description={end.isError ? labels.consentEndFailed : labels.consentEndText}
        busy={end.isPending}
        confirmLabel={labels.consentEndConfirm}
        cancelLabel={labels.cancel}
        onCancel={() => {
          setAsking(false);
        }}
        onConfirm={() => {
          end.mutate();
        }}
      />
    </>
  );
}
