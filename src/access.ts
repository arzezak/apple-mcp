type AccessCalls = { status: string; request: string; denied: string };

// The bridge returns the authorization status as a string, hence Number().
// The access request's completion callback never fires under osascript, so
// the status is polled.
export function accessStatements({
  status,
  request,
  denied,
}: AccessCalls): string {
  return `const status = () => Number(${status});

if (status() === 0) {
  ${request};
  const deadline = Date.now() + 45000;

  while (status() === 0 && Date.now() < deadline)
    $.NSRunLoop.currentRunLoop.runUntilDate(
      $.NSDate.dateWithTimeIntervalSinceNow(0.2),
    );
}

if (status() !== 3) throw new Error(${JSON.stringify(denied)});`;
}
