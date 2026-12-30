import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';

import { Button } from '../../components/button/button';
import { ConfirmDialog } from '../../components/confirm-dialog/confirm-dialog';
import { Icon } from '../../components/icon/icon';
import { button } from '../../components/recipes';
import { ChatFace, useChatSettings } from '../chat-context';
import { useAssistant } from './assistant-context';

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
  return { consent, waiting, start };
}

/**
 * Asks the person's permission in the place of the chat, once: the sign-in opens in a tab of its own and the chat takes
 * its place back when it is given. A person whose role allows none goes straight to the chat. It waits before it shows,
 * so an answer that comes at once never flashes it.
 */
export function AssistantConsent({ children }: { children: ReactNode }): ReactNode {
  const { labels } = useChatSettings();
  const { consent, waiting, start } = useConsent();
  if (consent.data && (consent.data.granted || !consent.data.needed)) {
    return children;
  }
  const ask = () => {
    if (consent.isError) {
      void consent.refetch();
      return;
    }
    // Opened on the click so the browser accepts it, and never given a way back to this window.
    const tab = window.open('about:blank', '_blank');
    if (tab) {
      tab.opener = null;
    }
    start.mutate(tab);
  };
  const failed = consent.isError || start.isError;
  let text = labels.consentText;
  if (waiting) {
    text = labels.consentWaiting;
  }
  if (failed) {
    text = labels.consentFailed;
  }
  return (
    <div
      className="ui-reveal-late grid h-full min-h-0 w-full flex-1 place-content-center justify-items-center overflow-y-auto px-6 py-10 text-center"
      aria-busy={consent.isPending}
    >
      <ChatFace className="size-16" />
      {consent.isPending ? (
        <p role="status" className="text-ink-2 mt-5 text-[16px]">
          {labels.consentOpening}
        </p>
      ) : (
        <>
          <h2 className="title-serif mt-5 text-[28px] leading-tight">{labels.consentTitle}</h2>
          <p role="status" className="text-muted mt-2 max-w-sm text-[14px] leading-6 text-pretty">
            {text}
          </p>
          <Button
            className={`mt-6 ${button({ tone: 'ink', size: 'lg' })}`}
            loading={start.isPending}
            onClick={ask}
          >
            {failed || waiting ? labels.retry : labels.consentStart}
          </Button>
        </>
      )}
    </div>
  );
}

/**
 * Takes the person's permission back, in words at the foot of the history: as a bare icon beside the chat it read as
 * signing out of the product.
 */
export function AssistantConsentEnd() {
  const { assistant, person } = useAssistant();
  const { labels } = useChatSettings();
  const client = useQueryClient();
  const [asking, setAsking] = useState(false);
  const { queryKey, queryFn } = assistant.consent(person);
  const consent = useQuery({ queryKey, queryFn, enabled: false });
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
  if (!consent.data?.granted) {
    return null;
  }
  return (
    <div className="px-3 pb-3">
      <Button
        className={button({ tone: 'ghost', size: 'sm' })}
        onClick={() => {
          end.reset();
          setAsking(true);
        }}
      >
        <Icon name="log-out" />
        {labels.consentEnd}
      </Button>
      <ConfirmDialog
        open={asking}
        title={labels.consentEndTitle}
        description={end.isError ? labels.consentEndFailed : labels.consentEndText}
        busy={end.isPending}
        confirmLabel={labels.consentEnd}
        cancelLabel={labels.cancel}
        onCancel={() => {
          setAsking(false);
        }}
        onConfirm={() => {
          end.mutate();
        }}
      />
    </div>
  );
}
