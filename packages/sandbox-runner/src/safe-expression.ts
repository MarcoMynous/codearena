/**
 * Zero-eval, AST-based constrained Python expression evaluator for
 * CodeArena Phase 4A.1 Programmable Door (`def unlock_door(power): return <expr>`).
 *
 * SECURITY PROPERTIES:
 * - Zero `eval`, zero `new Function`, zero `node:vm`.
 * - Explicit token & AST allow-list only (`power`, numbers, True/False, arithmetic,
 *   comparisons, `and`/`or`/`not`, parentheses).
 * - Strict source length, token count, and AST nesting depth limits.
 * - Cannot access globals, properties, imports, loops, or function calls.
 */

export interface DoorTestCaseResult {
  inputPower: number;
  expected: boolean;
  actual: boolean | string;
  passed: boolean;
}

export interface DoorValidationResult {
  passed: boolean;
  error?: string;
  diagnostic: string;
  testResults: DoorTestCaseResult[];
}

type TokenType =
  | "NUMBER"
  | "IDENT"
  | "BOOL"
  | "OP"
  | "LPAREN"
  | "RPAREN"
  | "EOF";

interface Token {
  type: TokenType;
  value: string;
}

const MAX_SOURCE_CHARS = 1000;
const MAX_TOKENS = 80;
const MAX_PARSER_DEPTH = 64;

function tokenize(expr: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;

  while (i < expr.length) {
    const ch = expr[i]!;
    if (/\s/.test(ch)) {
      i++;
      continue;
    }

    if (tokens.length >= MAX_TOKENS) {
      throw new Error(`Expression exceeds maximum complexity (${MAX_TOKENS} tokens).`);
    }

    // Two-char operators
    const two = expr.slice(i, i + 2);
    if (["==", "!=", ">=", "<=", "//"].includes(two)) {
      tokens.push({ type: "OP", value: two });
      i += 2;
      continue;
    }

    // Single-char operators & parens
    if (ch === "(") {
      tokens.push({ type: "LPAREN", value: "(" });
      i++;
      continue;
    }
    if (ch === ")") {
      tokens.push({ type: "RPAREN", value: ")" });
      i++;
      continue;
    }
    if (["+", "-", "*", "/", "%", ">", "<"].includes(ch)) {
      tokens.push({ type: "OP", value: ch });
      i++;
      continue;
    }

    // Number literal (int or float)
    if (/[0-9]/.test(ch)) {
      let numStr = "";
      let dotCount = 0;
      while (i < expr.length && /[0-9.]/.test(expr[i]!)) {
        if (expr[i] === ".") dotCount++;
        if (dotCount > 1) throw new Error("Invalid numeric literal.");
        numStr += expr[i++];
      }
      tokens.push({ type: "NUMBER", value: numStr });
      continue;
    }

    // Identifier / keyword
    if (/[A-Za-z_]/.test(ch)) {
      let ident = "";
      while (i < expr.length && /[A-Za-z0-9_]/.test(expr[i]!)) {
        ident += expr[i++];
      }
      if (ident === "True" || ident === "False") {
        tokens.push({ type: "BOOL", value: ident });
      } else if (ident === "and" || ident === "or" || ident === "not") {
        tokens.push({ type: "OP", value: ident });
      } else if (ident === "power") {
        tokens.push({ type: "IDENT", value: ident });
      } else {
        throw new Error(
          `Disallowed identifier '${ident}'. Only 'power', 'True', 'False', 'and', 'or', 'not' are permitted.`,
        );
      }
      continue;
    }

    throw new Error(`Disallowed character '${ch}' in expression.`);
  }

  tokens.push({ type: "EOF", value: "" });
  return tokens;
}

type AstNode =
  | { kind: "number"; value: number }
  | { kind: "bool"; value: boolean }
  | { kind: "ident"; name: "power" }
  | { kind: "unary"; op: "not" | "-" | "+"; operand: AstNode }
  | { kind: "binary"; op: string; left: AstNode; right: AstNode };

class ExpressionParser {
  private pos = 0;
  constructor(private readonly tokens: Token[]) {}

  private peek(): Token {
    return this.tokens[this.pos] ?? { type: "EOF", value: "" };
  }

  private consume(): Token {
    return this.tokens[this.pos++] ?? { type: "EOF", value: "" };
  }

  parse(): AstNode {
    const node = this.parseOr(0);
    if (this.peek().type !== "EOF") {
      throw new Error(`Unexpected token '${this.peek().value}'.`);
    }
    return node;
  }

  private guardDepth(depth: number) {
    if (depth > MAX_PARSER_DEPTH) {
      throw new Error(`Expression nesting exceeds maximum depth.`);
    }
  }

  private parseOr(depth: number): AstNode {
    this.guardDepth(depth);
    let left = this.parseAnd(depth + 1);
    while (this.peek().type === "OP" && this.peek().value === "or") {
      this.consume();
      const right = this.parseAnd(depth + 1);
      left = { kind: "binary", op: "or", left, right };
    }
    return left;
  }

  private parseAnd(depth: number): AstNode {
    this.guardDepth(depth);
    let left = this.parseNot(depth + 1);
    while (this.peek().type === "OP" && this.peek().value === "and") {
      this.consume();
      const right = this.parseNot(depth + 1);
      left = { kind: "binary", op: "and", left, right };
    }
    return left;
  }

  private parseNot(depth: number): AstNode {
    this.guardDepth(depth);
    if (this.peek().type === "OP" && this.peek().value === "not") {
      this.consume();
      return { kind: "unary", op: "not", operand: this.parseNot(depth + 1) };
    }
    return this.parseComparison(depth + 1);
  }

  private parseComparison(depth: number): AstNode {
    this.guardDepth(depth);
    let left = this.parseAdditive(depth + 1);
    const cmpOps = new Set(["==", "!=", ">=", "<=", ">", "<"]);
    while (this.peek().type === "OP" && cmpOps.has(this.peek().value)) {
      const op = this.consume().value;
      const right = this.parseAdditive(depth + 1);
      left = { kind: "binary", op, left, right };
    }
    return left;
  }

  private parseAdditive(depth: number): AstNode {
    this.guardDepth(depth);
    let left = this.parseMultiplicative(depth + 1);
    while (
      this.peek().type === "OP" &&
      (this.peek().value === "+" || this.peek().value === "-")
    ) {
      const op = this.consume().value;
      const right = this.parseMultiplicative(depth + 1);
      left = { kind: "binary", op, left, right };
    }
    return left;
  }

  private parseMultiplicative(depth: number): AstNode {
    this.guardDepth(depth);
    let left = this.parseUnary(depth + 1);
    const mulOps = new Set(["*", "/", "//", "%"]);
    while (this.peek().type === "OP" && mulOps.has(this.peek().value)) {
      const op = this.consume().value;
      const right = this.parseUnary(depth + 1);
      left = { kind: "binary", op, left, right };
    }
    return left;
  }

  private parseUnary(depth: number): AstNode {
    this.guardDepth(depth);
    if (
      this.peek().type === "OP" &&
      (this.peek().value === "-" || this.peek().value === "+")
    ) {
      const op = this.consume().value as "-" | "+";
      return { kind: "unary", op, operand: this.parseUnary(depth + 1) };
    }
    return this.parsePrimary(depth + 1);
  }

  private parsePrimary(depth: number): AstNode {
    this.guardDepth(depth);
    const tok = this.peek();
    if (tok.type === "NUMBER") {
      this.consume();
      const val = Number(tok.value);
      if (!Number.isFinite(val)) throw new Error("Invalid number.");
      return { kind: "number", value: val };
    }
    if (tok.type === "BOOL") {
      this.consume();
      return { kind: "bool", value: tok.value === "True" };
    }
    if (tok.type === "IDENT") {
      this.consume();
      return { kind: "ident", name: "power" };
    }
    if (tok.type === "LPAREN") {
      this.consume();
      const inner = this.parseOr(depth + 1);
      if (this.peek().type !== "RPAREN") {
        throw new Error("Missing closing parenthesis ')'.");
      }
      this.consume();
      return inner;
    }
    throw new Error(`Unexpected token '${tok.value || "end of line"}'.`);
  }
}

function evaluateAst(node: AstNode, power: number): number | boolean {
  switch (node.kind) {
    case "number":
      return node.value;
    case "bool":
      return node.value;
    case "ident":
      return power;
    case "unary": {
      const val = evaluateAst(node.operand, power);
      if (node.op === "not") return !val;
      if (typeof val !== "number") {
        throw new Error(`Unary '${node.op}' requires a numeric operand.`);
      }
      return node.op === "-" ? -val : +val;
    }
    case "binary": {
      if (node.op === "and") {
        return Boolean(evaluateAst(node.left, power)) &&
          Boolean(evaluateAst(node.right, power));
      }
      if (node.op === "or") {
        return Boolean(evaluateAst(node.left, power)) ||
          Boolean(evaluateAst(node.right, power));
      }
      const l = evaluateAst(node.left, power);
      const r = evaluateAst(node.right, power);
      if (node.op === "==") return l === r;
      if (node.op === "!=") return l !== r;
      if (typeof l !== "number" || typeof r !== "number") {
        throw new Error(`Operator '${node.op}' requires numeric operands.`);
      }
      switch (node.op) {
        case ">":
          return l > r;
        case ">=":
          return l >= r;
        case "<":
          return l < r;
        case "<=":
          return l <= r;
        case "+":
          return l + r;
        case "-":
          return l - r;
        case "*":
          return l * r;
        case "/":
          if (r === 0) throw new Error("Division by zero.");
          return l / r;
        case "//":
          if (r === 0) throw new Error("Floor division by zero.");
          return Math.floor(l / r);
        case "%":
          if (r === 0) throw new Error("Modulo by zero.");
          return l % r;
        default:
          throw new Error(`Unsupported operator '${node.op}'.`);
      }
    }
  }
}

/**
 * Extracts the `<expr>` from a constrained Python function:
 * ```python
 * def unlock_door(power):
 *     return <expr>
 * ```
 */
export function extractUnlockDoorExpression(sourceCode: string): string {
  if (sourceCode.length > MAX_SOURCE_CHARS) {
    throw new Error(`Program exceeds ${MAX_SOURCE_CHARS} character limit.`);
  }

  const lines = sourceCode
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => line.replace(/#.*$/, "").trimEnd())
    .filter((line) => line.trim().length > 0);

  if (lines.length !== 2) {
    throw new Error(
      "Expected `def unlock_door(power):` followed by a single `return <expression>` statement.",
    );
  }

  const header = lines[0]!.trim();
  if (!/^def\s+unlock_door\(\s*power\s*\)\s*:$/.test(header)) {
    throw new Error("Function signature must remain `def unlock_door(power):`.");
  }

  const bodyLine = lines[1]!;
  if (!/^\s+return\s+(.+)$/.test(bodyLine)) {
    throw new Error("Body must be an indented `return <expression>` statement.");
  }

  const match = bodyLine.match(/^\s+return\s+(.+)$/);
  return match![1]!.trim();
}

const BOUNDARY_TEST_POWERS = [-10, 0, 25, 49, 49.9, 50, 50.1, 75, 100, 250];

/**
 * Validates the player's `unlock_door(power)` program against boundary cases.
 * Required behavior: return True when power >= 50, False otherwise.
 */
export function validateUnlockDoorProgram(
  sourceCode: string,
): DoorValidationResult {
  let ast: AstNode;
  try {
    const expr = extractUnlockDoorExpression(sourceCode);
    const tokens = tokenize(expr);
    ast = new ExpressionParser(tokens).parse();
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Invalid syntax.";
    return {
      passed: false,
      error: msg,
      diagnostic: `Syntax / Safety Check Failed: ${msg}`,
      testResults: [],
    };
  }

  const testResults: DoorTestCaseResult[] = [];
  for (const power of BOUNDARY_TEST_POWERS) {
    const expected = power >= 50;
    try {
      const actual = evaluateAst(ast, power);
      if (typeof actual !== "boolean") {
        testResults.push({
          inputPower: power,
          expected,
          actual: String(actual),
          passed: false,
        });
      } else {
        testResults.push({
          inputPower: power,
          expected,
          actual,
          passed: actual === expected,
        });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Evaluation error";
      testResults.push({
        inputPower: power,
        expected,
        actual: msg,
        passed: false,
      });
    }
  }

  const firstFailure = testResults.find((r) => !r.passed);
  if (firstFailure) {
    return {
      passed: false,
      diagnostic: `Failed boundary test for power = ${firstFailure.inputPower}: expected ${firstFailure.expected ? "True" : "False"}, got ${firstFailure.actual === true ? "True" : firstFailure.actual === false ? "False" : firstFailure.actual}.`,
      testResults,
    };
  }

  return {
    passed: true,
    diagnostic: `All ${testResults.length}/${testResults.length} boundary tests passed (power >= 50). Door relay unlocked.`,
    testResults,
  };
}
