import { useEffect } from 'react';

export default function UnsavedChangesGuard({ active, skipRef }) {
  useEffect(() => {
    const onBeforeUnload = (e) => {
      if (skipRef?.current) return;
      if (active) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [active, skipRef]);
  return null;
}
