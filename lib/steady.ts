type Action<R> = (state: Awaited<R>, form: FormData) => Promise<R>;
const dropped = (e: unknown) => e instanceof TypeError; // what browsers throw when a request never gets an answer

/** Wraps a server action so a dropped connection shows a message instead of replacing the page. Only retry actions that are safe to run twice. */
export const steady = <R,>(action: Action<R>, failed: R, retry = false): Action<R> => async (state, form) => {
  for (let left = retry ? 1 : 0; ; left--) try { return await action(state, form); } catch (e) {
    if (!dropped(e)) throw e;
    if (left < 1) return failed;
    await new Promise((r) => setTimeout(r, 700));
  }
};
