/**
 * Low-code runtime: a generic evaluator for the declarative spec.
 *
 * There is no hand-written booking logic here. The engine only knows how to
 * evaluate expression trees and how to walk the rule table; every business rule
 * lives in spec/rules.json and every piece of data in spec/room.json.
 *
 * The same module is used by the page (browser) and by the tests (Node).
 */

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

export function minutes(label) {
  if (typeof label !== 'string' || !TIME_PATTERN.test(label.trim())) return NaN;
  const [hours, mins] = label.trim().split(':').map(Number);
  return hours * 60 + mins;
}

export function label(minutesFromMidnight) {
  const total = ((minutesFromMidnight % 1440) + 1440) % 1440;
  const hours = String(Math.floor(total / 60)).padStart(2, '0');
  const mins = String(total % 60).padStart(2, '0');
  return `${hours}:${mins}`;
}

export function overlaps(a, b) {
  // Touching endpoints are allowed: the interval is [start, end).
  return a.start < b.end && b.start < a.end;
}

const FUNCTIONS = {
  minutes: (args) => minutes(args[0]),
  isBlank: (args) => args[0] === undefined || args[0] === null || String(args[0]).trim() === '',
  notTime: (args) => !TIME_PATTERN.test(String(args[0] ?? '').trim()),
  notInteger: (args) => !Number.isInteger(Number(args[0])),
  interval: (args) => ({ start: Number(args[0]), end: Number(args[1]) }),
  overlapsAny: (args) => {
    const target = args[0];
    return (args[1] ?? []).some((booking) => overlaps(target, booking));
  },
};

/**
 * Evaluates an expression tree. Only whitelisted operations and functions are
 * reachable, so the spec cannot execute arbitrary code.
 */
export function evaluate(expression, context) {
  if (!expression || typeof expression !== 'object') return undefined;
  switch (expression.op) {
    case 'const':
      return expression.value;
    case 'var':
      return context[expression.name];
    case 'and':
      return expression.args.every((item) => Boolean(evaluate(item, context)));
    case 'or':
      return expression.args.some((item) => Boolean(evaluate(item, context)));
    case 'not':
      return !evaluate(expression.arg, context);
    case 'lt':
      return evaluate(expression.left, context) < evaluate(expression.right, context);
    case 'lte':
      return evaluate(expression.left, context) <= evaluate(expression.right, context);
    case 'gt':
      return evaluate(expression.left, context) > evaluate(expression.right, context);
    case 'gte':
      return evaluate(expression.left, context) >= evaluate(expression.right, context);
    case 'eq':
      return evaluate(expression.left, context) === evaluate(expression.right);
    case 'call': {
      const fn = FUNCTIONS[expression.name];
      if (!fn) throw new Error(`Unknown function in spec: ${expression.name}`);
      return fn((expression.args ?? []).map((item) => evaluate(item, context)));
    }
    default:
      throw new Error(`Unknown operation in spec: ${expression.op}`);
  }
}

function fill(template, context) {
  return String(template).replace(/\{\{(\w+)\}\}/g, (_, name) =>
    context[name] === undefined ? '' : String(context[name]),
  );
}

/**
 * Runs the validation rules and the decision rules for one request.
 * Returns a plain result object; it never mutates the spec or the bookings.
 */
export function runCheck(spec, input) {
  const bookings = (spec.bookings ?? []).map((booking) => ({ ...booking }));
  const startMin = minutes(input.startTime);
  const duration = Number(input.duration);
  const endMin = Number.isFinite(startMin) ? startMin + (Number.isFinite(duration) ? duration : 0) : NaN;

  const context = {
    startTime: input.startTime,
    duration,
    startMin,
    endMin,
    startLabel: Number.isFinite(startMin) ? label(startMin) : '--:--',
    endLabel: Number.isFinite(endMin) ? label(endMin) : '--:--',
    blocked: input.roomStatus ? input.roomStatus === 'blocked' : Boolean(spec.room.blocked),
    roomName: spec.room.name,
    bookings,
    currentTime: spec.constraints.currentTime,
    maxDuration: spec.constraints.maxDuration,
    minDuration: spec.constraints.minDuration,
  };

  for (const rule of spec.rules.validation) {
    if (evaluate(rule.when, context)) {
      return {
        ok: false,
        available: false,
        reasonCode: 'VALIDATION',
        rule: rule.id,
        message: fill(rule.message, context),
        errors: [fill(rule.message, context)],
        bookings,
      };
    }
  }

  for (const rule of spec.rules.decision) {
    if (evaluate(rule.when, context)) {
      return {
        ok: true,
        available: rule.available,
        reasonCode: rule.reasonCode,
        rule: rule.id,
        message: fill(rule.message, context),
        errors: [],
        bookings,
      };
    }
  }

  throw new Error('The rule table has no fallback rule.');
}

/** Loads the three spec files and returns one object the runtime can evaluate. */
export async function loadSpec(basePath = './spec') {
  const [room, rules, form] = await Promise.all([
    fetch(`${basePath}/room.json`).then((r) => r.json()),
    fetch(`${basePath}/rules.json`).then((r) => r.json()),
    fetch(`${basePath}/form.json`).then((r) => r.json()),
  ]);
  return { ...room, rules, form };
}
