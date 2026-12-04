"use client";

import { useEffect, useRef } from "react";
import DEMO_NEWSLETTER_USERNAMES from "@/autogen/demo_newsletter_usernames.json";
import useButtondownCookie, {
  USERNAME_COOKIE,
} from "@/hooks/useButtondownCookie";

// Assume the default 8px margin on a body tag.
const GUTTER = 40;

const FALLBACK_USERNAME = "buttondown";
const DEMO_USERNAMES = new Set<string>(DEMO_NEWSLETTER_USERNAMES);

const resizeIframe = (iframe: HTMLIFrameElement) => {
  iframe.style.height = `${
    (iframe.contentWindow?.document.body?.scrollHeight || 0) + GUTTER
  }px`;
};

const SelfResizingIframe = ({ srcDoc }: { srcDoc: string }) => {
  const username = useButtondownCookie(USERNAME_COOKIE);
  // The cookie is set on `.buttondown.com`, so demo-only usernames from
  // `demo.buttondown.com` leak into docs. Those usernames don't exist on
  // production, so fall back to a known-good newsletter in that case.
  const ownUsername =
    username && !DEMO_USERNAMES.has(username) ? username : null;
  const resolvedUsername = ownUsername ?? FALLBACK_USERNAME;
  srcDoc = srcDoc.replace("{username}", resolvedUsername);

  const iframeRef = useRef<HTMLIFrameElement>(null);

  // When the iFrame finishes loading, adjust its height to match its content.
  // This is a bit of a hack, but it works well enough.
  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) {
      return;
    }
    resizeIframe(iframe);
  }, []);

  return (
    <>
      <iframe
        key={resolvedUsername}
        srcDoc={srcDoc}
        ref={iframeRef}
        onLoad={(event) => resizeIframe(event.currentTarget)}
        sandbox={ownUsername ? undefined : "allow-same-origin"}
        className="w-full h-48"
        title="Live code block"
      />
      {username !== undefined && !ownUsername && (
        <p className="mt-2 text-sm text-gray-500">
          Log in to Buttondown to try this form with your own newsletter.
        </p>
      )}
    </>
  );
};

export default SelfResizingIframe;
