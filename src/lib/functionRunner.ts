import type { FunctionSignature, ProgrammingLanguage, Question } from "../types/models";

// Generated language source contains escaped quotes by design.
/* eslint-disable no-useless-escape */

type TypeNode = { kind: "scalar"; name: string } | { kind: "array"; item: TypeNode };

function parseType(rawType: string): TypeNode {
  const type = rawType.trim().replace(/^List</i, "list<");
  if (type.endsWith("[]")) return { kind: "array", item: parseType(type.slice(0, -2)) };
  if (type.startsWith("list<") && type.endsWith(">")) {
    return { kind: "array", item: parseType(type.slice(5, -1)) };
  }
  return { kind: "scalar", name: type.toLowerCase() };
}

function isNode(type: TypeNode, name: "treenode" | "listnode"): boolean {
  return type.kind === "scalar" && type.name.toLowerCase() === name;
}

function utf8Base64(value: string): string {
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function encodeValue(type: TypeNode, value: unknown): string[] {
  if (isNode(type, "treenode") || isNode(type, "listnode")) {
    const values =
      isNode(type, "treenode") && Array.isArray(value)
        ? treeToHeap(value)
        : Array.isArray(value)
          ? value
          : [];
    // Array.from visits heap holes as undefined ("x"); map skips them and breaks the count.
    return [
      String(values.length),
      ...Array.from(values, (item) => (item == null ? "x" : String(item))),
    ];
  }
  if (type.kind === "array") {
    const values = Array.isArray(value) ? value : [];
    return [String(values.length), ...values.flatMap((item) => encodeValue(type.item, item))];
  }
  switch (type.name) {
    case "string":
    case "character":
      return [utf8Base64(String(value ?? ""))];
    case "boolean":
      return [value ? "1" : "0"];
    case "double":
      return [String(Number(value ?? 0))];
    default:
      return [String(Number(value ?? 0))];
  }
}

function treeToHeap(levelValues: unknown[]): unknown[] {
  if (levelValues.length === 0) return [];
  const heap: unknown[] = [];
  const pending: { value: unknown; index: number }[] = [{ value: levelValues[0], index: 0 }];
  let cursor = 1;
  while (pending.length > 0) {
    const node = pending.shift()!;
    heap[node.index] = node.value;
    if (node.value == null) continue;
    for (const offset of [1, 2]) {
      if (cursor >= levelValues.length) break;
      const value = levelValues[cursor++];
      const index = node.index * 2 + offset;
      heap[index] = value;
      pending.push({ value, index });
    }
  }
  while (heap.length > 0 && heap.at(-1) == null) heap.pop();
  return heap;
}

/** Encodes public JSON-array fixtures into a small, language-neutral token stream. */
export function encodeFunctionInput(input: string, signature: FunctionSignature): string {
  let values: unknown;
  try {
    values = JSON.parse(input);
  } catch {
    throw new Error("This function-style test case is not valid JSON.");
  }
  if (signature.mode === "raw") values = [input];
  if (!Array.isArray(values) || values.length !== signature.parameters.length) {
    throw new Error(`Test case must provide ${signature.parameters.length} function argument(s).`);
  }
  return signature.parameters
    .flatMap((parameter, index) => encodeValue(parseType(parameter.type), values[index]))
    .join(" ")
    .concat("\n");
}

export function canonicalExpectedOutput(output: string, signature: FunctionSignature): string {
  void signature;
  try {
    return JSON.stringify(JSON.parse(output));
  } catch {
    return output.trim();
  }
}

function cppType(type: TypeNode): string {
  if (type.kind === "array") return `vector<${cppType(type.item)}>`;
  switch (type.name) {
    case "integer":
      return "int";
    case "long":
      return "long long";
    case "double":
      return "double";
    case "boolean":
      return "bool";
    case "string":
      return "string";
    case "character":
      return "char";
    case "treenode":
      return "TreeNode*";
    case "listnode":
      return "ListNode*";
    case "void":
      return "void";
    default:
      return "string";
  }
}

function javaType(type: TypeNode): string {
  if (type.kind === "array") return `${javaType(type.item)}[]`;
  switch (type.name) {
    case "integer":
      return "int";
    case "long":
      return "long";
    case "double":
      return "double";
    case "boolean":
      return "boolean";
    case "string":
      return "String";
    case "character":
      return "char";
    case "treenode":
      return "TreeNode";
    case "listnode":
      return "ListNode";
    case "void":
      return "void";
    default:
      return "String";
  }
}

function rustType(type: TypeNode): string {
  if (type.kind === "array") return `Vec<${rustType(type.item)}>`;
  switch (type.name) {
    case "integer":
      return "i32";
    case "long":
      return "i64";
    case "double":
      return "f64";
    case "boolean":
      return "bool";
    case "string":
      return "String";
    case "character":
      return "char";
    case "treenode":
      return "std::option::Option<std::rc::Rc<std::cell::RefCell<TreeNode>>>";
    case "listnode":
      return "Option<Box<ListNode>>";
    case "void":
      return "()";
    default:
      return "String";
  }
}

function pyType(type: TypeNode): string {
  if (type.kind === "array") return `list[${pyType(type.item)}]`;
  return (
    {
      integer: "int",
      long: "int",
      double: "float",
      boolean: "bool",
      string: "str",
      character: "str",
      treenode: "TreeNode | None",
      listnode: "ListNode | None",
      void: "None",
    }[type.name] ?? "str"
  );
}

function defaultValue(type: TypeNode, language: ProgrammingLanguage): string {
  if (type.kind === "array") {
    if (language === "java") {
      const mapped = javaType(type);
      const rank = mapped.match(/\[\]/g)?.length ?? 1;
      return `new ${mapped.replace(/\[\]/g, "")}[0]${"[]".repeat(rank - 1)}`;
    }
    if (language === "python") return "[]";
    if (language === "javascript") return "[]";
    if (language === "rust") return "Vec::new()";
    return "{}";
  }
  if (type.name === "void") return language === "rust" ? "()" : "";
  if (type.name === "boolean") return language === "python" ? "False" : "false";
  if (type.name === "string") return language === "python" ? '""' : '""';
  if (type.name === "treenode" || type.name === "listnode") {
    if (language === "python") return "None";
    if (language === "javascript" || language === "java") return "null";
    if (language === "cpp") return "nullptr";
    return "Default::default()";
  }
  if (language === "rust") return "Default::default()";
  return "0";
}

export function createFunctionStarter(
  signature: FunctionSignature,
  language: ProgrammingLanguage,
  snippet?: string,
): string {
  if (typeof snippet === "string" && snippet.trim()) return snippet;
  const methodName = methodNameForLanguage(signature, language);
  const parameters = signature.parameters;
  const returnType = parseType(signature.returnType);
  const returnsVoid = returnType.kind === "scalar" && returnType.name === "void";
  if (language === "python") {
    const args = parameters.map((p) => `${p.name}: ${pyType(parseType(p.type))}`).join(", ");
    const resultType = pyType(returnType);
    return `class Solution:\n    def ${methodName}(self${args ? `, ${args}` : ""}) -> ${resultType}:\n        # TODO: Return the answer.\n        ${returnsVoid ? "return" : `return ${defaultValue(returnType, language)}`}\n`;
  }
  if (language === "javascript") {
    const args = parameters.map((parameter) => parameter.name).join(", ");
    return `class Solution {\n  ${methodName}(${args}) {\n    // TODO: Return the answer.\n    ${returnsVoid ? "return;" : `return ${defaultValue(returnType, language)};`}\n  }\n}\n`;
  }
  if (language === "java") {
    const args = parameters
      .map((parameter) => `${javaType(parseType(parameter.type))} ${parameter.name}`)
      .join(", ");
    const result = javaType(returnType);
    const fallback = returnsVoid ? "return;" : `return ${defaultValue(returnType, language)};`;
    return `class Solution {\n    public ${result} ${methodName}(${args}) {\n        // TODO: Return the answer.\n        ${fallback}\n    }\n}\n`;
  }
  if (language === "cpp") {
    const args = parameters
      .map((parameter) => {
        const type = parseType(parameter.type);
        const mapped = cppType(type);
        const byRef = type.kind === "array" ? "&" : "";
        return `${mapped}${byRef} ${parameter.name}`;
      })
      .join(", ");
    const result = cppType(returnType);
    const fallback = returnsVoid ? "return;" : "return {};";
    return `class Solution {\npublic:\n    ${result} ${methodName}(${args}) {\n        // TODO: Return the answer.\n        ${fallback}\n    }\n};\n`;
  }
  const args = parameters
    .map((parameter) => {
      const type = parseType(parameter.type);
      const isMutableInput = returnsVoid && type.kind === "array";
      return `${parameter.name}: ${isMutableInput ? `&mut ${rustType(type)}` : rustType(type)}`;
    })
    .join(", ");
  const result = rustType(returnType);
  const fallback = returnsVoid ? "return;" : "Default::default()";
  return `struct Solution;\n\nimpl Solution {\n    fn ${methodName}(&self${args ? `, ${args}` : ""}) -> ${result} {\n        // TODO: Return the answer.\n        ${fallback}\n    }\n}\n`;
}

/** LeetCode spells methods in camelCase for Python/Java/JS/C++ and snake_case for Rust. */
function methodNameForLanguage(
  signature: FunctionSignature,
  language: ProgrammingLanguage,
): string {
  const name = signature.methodName?.trim() || "solve";
  if (language === "rust") {
    return name
      .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
      .replace(/([A-Z]+)([A-Z][a-z])/g, "$1_$2")
      .toLowerCase();
  }
  if (language === "python") return name;
  return name.replace(/_+([a-zA-Z0-9])/g, (_, character: string) => character.toUpperCase());
}

function functionArgument(value: string, type: TypeNode, language: ProgrammingLanguage): string {
  if (language === "cpp") {
    if (isNode(type, "treenode")) return "_tree";
    if (isNode(type, "listnode")) return "_list";
    return value;
  }
  if (language === "java") {
    if (isNode(type, "treenode")) return "_tree";
    if (isNode(type, "listnode")) return "_list";
    return value;
  }
  if (language === "rust") {
    if (isNode(type, "treenode")) return "_tree";
    if (isNode(type, "listnode")) return "_list";
  }
  return value;
}

function jsMethodName(source: string, signature: FunctionSignature): string {
  const expected = methodNameForLanguage(signature, "javascript");
  if (/\bclass\s+Solution\b/.test(source)) return expected;
  const declared = [
    ...source.matchAll(/\b(?:var|let|const)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?function\b/g),
    ...source.matchAll(/\bfunction\s+([A-Za-z_$][\w$]*)\s*\(/g),
  ].map((match) => match[1]);
  const normalized = (name: string) => name.replace(/_/g, "").toLowerCase();
  return (
    declared.find((name) => normalized(name) === normalized(expected)) ?? declared[0] ?? expected
  );
}

function jsHarness(signature: FunctionSignature, source: string): string {
  const classStyle = /\bclass\s+Solution\b/.test(source);
  const methodName = jsMethodName(source, signature);
  const params = signature.parameters.map((parameter) => {
    const type = parseType(parameter.type);
    if (isNode(type, "treenode")) return `const ${parameter.name} = _readTree();`;
    if (isNode(type, "listnode")) return `const ${parameter.name} = _readList();`;
    if (type.kind === "array") return `const ${parameter.name} = ${jsRead(type)};`;
    return `const ${parameter.name} = ${jsRead(type)};`;
  });
  const call = signature.parameters
    .map((parameter) => functionArgument(parameter.name, parseType(parameter.type), "javascript"))
    .join(", ");
  const callee = classStyle ? `solution.${methodName}` : methodName;
  const setup = classStyle ? "const solution = new Solution();\n" : "";
  const invocation =
    signature.returnType.toLowerCase() === "void"
      ? `${callee}(${call});\nconst _result = ${signature.parameters[0]?.name ?? "null"};`
      : `const _result = ${callee}(${call});`;
  const output =
    signature.mode === "raw" ? 'String(_result ?? "")' : "JSON.stringify(_jsonValue(_result))";
  return `\nimport { readFileSync as _readFileSync } from "node:fs";\nconst _tokens = _readFileSync(0, "utf8").trim().split(/\\s+/).filter(Boolean);\nlet _cursor = 0;\nconst _next = () => _tokens[_cursor++];\nconst _string = () => Buffer.from(_next() || "", "base64").toString("utf8");\nconst _array = (read) => { const n = Number(_next()); return Array.from({ length: Math.max(0, n) }, read); };\nconst _tree = (values) => { const nodes = values.map((value) => value == null ? null : ({ val: value, left: null, right: null })); for (let i=0;i<nodes.length;i++) if(nodes[i]) { nodes[i].left=nodes[2*i+1]??null; nodes[i].right=nodes[2*i+2]??null; } return nodes[0] ?? null; };\nconst _readTree = () => _tree(_array(() => { const token = _next(); return token === "x" ? null : Number(token); }));\nconst _readList = () => { const values = _array(() => Number(_next())); let head = null, tail = null; for (const val of values) { const node = { val, next: null }; if (tail) tail.next = node; else head = node; tail = node; } return head; };\nconst _jsonValue = (value) => { if (value && typeof value === "object" && "val" in value) { if ("next" in value) { const values = []; for (let node = value; node; node = node.next) values.push(node.val); return values; } const values = []; const queue = [value]; while (queue.length) { const node = queue.shift(); values.push(node ? node.val : null); if (node) queue.push(node.left ?? null, node.right ?? null); } while (values.at(-1) === null) values.pop(); return values; } if (Array.isArray(value)) return value.map(_jsonValue); return value; };\n${params.join("\n")}\n${setup}${invocation}\nprocess.stdout.write(${output} + "\\n");\n`;
}

function jsRead(type: TypeNode): string {
  if (isNode(type, "treenode")) return "_readTree()";
  if (isNode(type, "listnode")) return "_readList()";
  if (type.kind === "array") return `_array(() => ${jsRead(type.item)})`;
  switch (type.name) {
    case "string":
      return "_string()";
    case "character":
      return "_string()[0] || ''";
    case "boolean":
      return "_next() === '1'";
    case "double":
      return "Number(_next())";
    default:
      return "Number(_next())";
  }
}

function pythonHarness(signature: FunctionSignature): string {
  const methodName = signature.methodName?.trim() || "solve";
  const params = signature.parameters.map((parameter) => {
    const type = parseType(parameter.type);
    return `${parameter.name} = ${pyRead(type)}`;
  });
  const call = signature.parameters.map((parameter) => parameter.name).join(", ");
  const returnsVoid = signature.returnType.toLowerCase() === "void";
  const body = returnsVoid
    ? `solution.${methodName}(${call})\n_result = ${signature.parameters[0]?.name ?? "None"}`
    : `_result = solution.${methodName}(${call})`;
  const output =
    signature.mode === "raw"
      ? "str(_result or '')"
      : "_json.dumps(_json_value(_result), separators=(',', ':'))";
  return `\nimport sys as _sys, base64 as _base64, json as _json\n_tokens = _sys.stdin.read().split()\n_cursor = 0\ndef _next():\n    global _cursor\n    value = _tokens[_cursor]\n    _cursor += 1\n    return value\ndef _string(): return _base64.b64decode(_next() or '').decode('utf-8')\ndef _array(read): return [read() for _ in range(max(0, int(_next())))]\ndef _tree(values):\n    if not values or values[0] is None: return None\n    nodes = [None if value is None else TreeNode(value) for value in values]\n    for index, node in enumerate(nodes):\n        if node is not None:\n            left, right = 2 * index + 1, 2 * index + 2\n            if left < len(nodes): node.left = nodes[left]\n            if right < len(nodes): node.right = nodes[right]\n    return nodes[0]\ndef _read_list():\n    values = _array(lambda: int(_next())); head = None; tail = None\n    for value in values:\n        node = ListNode(value)\n        if tail is None: head = node\n        else: tail.next = node\n        tail = node\n    return head\ndef _json_value(value):\n    if hasattr(value, 'val') and hasattr(value, 'left'):\n        values = []; queue = [value]\n        while queue:\n            node = queue.pop(0); values.append(None if node is None else node.val)\n            if node is not None: queue.extend([node.left, node.right])\n        while values and values[-1] is None: values.pop()\n        return values\n    if hasattr(value, 'val') and hasattr(value, 'next'):\n        values = []\n        while value is not None: values.append(value.val); value = value.next\n        return values\n    if isinstance(value, list): return [_json_value(item) for item in value]\n    return value\n${params.map((line) => line.replaceAll("\n", "\n")).join("\n")}\nsolution = Solution()\n${body}\n_sys.stdout.write(${output} + '\\n')\n`;
}

function pyRead(type: TypeNode): string {
  if (isNode(type, "treenode"))
    return `_tree(_array(lambda: (None if _next() == 'x' else int(_tokens[_cursor - 1]))))`;
  if (isNode(type, "listnode")) return "_read_list()";
  if (type.kind === "array") return `_array(lambda: ${pyRead(type.item)})`;
  switch (type.name) {
    case "string":
      return "_string()";
    case "character":
      return "_string()[:1]";
    case "boolean":
      return "_next() == '1'";
    case "double":
      return "float(_next())";
    default:
      return "int(_next())";
  }
}

function javaRead(type: TypeNode, tokens: string): string {
  if (isNode(type, "treenode")) return `_tree(_readTreeValues(${tokens}))`;
  if (isNode(type, "listnode")) return `_list(_readIntArray(${tokens}))`;
  if (type.kind === "array") {
    const item = type.item;
    if (item.kind === "scalar" && item.name === "integer") return `_readIntArray(${tokens})`;
    if (item.kind === "scalar" && item.name === "long") return `_readLongArray(${tokens})`;
    if (item.kind === "scalar" && item.name === "double") return `_readDoubleArray(${tokens})`;
    if (item.kind === "scalar" && item.name === "boolean") return `_readBooleanArray(${tokens})`;
    if (item.kind === "scalar" && item.name === "character") return `_readCharArray(${tokens})`;
    if (item.kind === "scalar" && item.name === "string") return `_readStringArray(${tokens})`;
    return `_read${javaReadHelperName(type)}(${tokens})`;
  }
  switch (type.name) {
    case "string":
      return `_readString(${tokens})`;
    case "character":
      return `_readChar(${tokens})`;
    case "boolean":
      return `_readBoolean(${tokens})`;
    case "double":
      return `_readDouble(${tokens})`;
    case "long":
      return `_readLong(${tokens})`;
    default:
      return `_readInt(${tokens})`;
  }
}

function javaReadHelperName(type: TypeNode): string {
  if (type.kind !== "array" || type.item.kind !== "array") return "ObjectArray";
  const item = type.item.item;
  if (item.kind === "scalar" && item.name === "character") return "CharMatrix";
  if (item.kind === "scalar" && item.name === "string") return "StringMatrix";
  return "IntMatrix";
}

function javaHarness(signature: FunctionSignature): string {
  const methodName = methodNameForLanguage(signature, "java");
  const declarations = signature.parameters.map((parameter) => {
    const type = parseType(parameter.type);
    const javaTypeName = javaType(type);
    return `${javaTypeName} ${parameter.name} = ${javaRead(type, "_input")};`;
  });
  const args = signature.parameters.map((parameter) => parameter.name).join(", ");
  const isVoid = signature.returnType.toLowerCase() === "void";
  const result = isVoid ? (signature.parameters[0]?.name ?? "null") : "_result";
  const invoke = isVoid
    ? `solution.${methodName}(${args}); Object _result = ${result};`
    : `Object _result = solution.${methodName}(${args});`;
  const output = signature.mode === "raw" ? "String.valueOf(_result)" : "_json(_result)";
  return `\nclass Main {\n  static class Tokens { final String[] values; int index = 0; Tokens() { java.util.Scanner scanner=new java.util.Scanner(System.in).useDelimiter("\\\\A"); String raw=scanner.hasNext()?scanner.next().trim():""; values=raw.isEmpty()?new String[0]:raw.split("\\\\s+"); } String next() { return values[index++]; } }\n  static byte[] _decode64(String value) { return java.util.Base64.getDecoder().decode(value); }\n  static String _readString(Tokens t) { return new String(_decode64(t.next()), java.nio.charset.StandardCharsets.UTF_8); }\n  static int _readInt(Tokens t) { return Integer.parseInt(t.next()); } static long _readLong(Tokens t) { return Long.parseLong(t.next()); } static double _readDouble(Tokens t) { return Double.parseDouble(t.next()); } static boolean _readBoolean(Tokens t) { return t.next().equals("1"); } static char _readChar(Tokens t) { return _readString(t).charAt(0); }\n  static int _count(Tokens t) { return Integer.parseInt(t.next()); }\n  static int[] _readIntArray(Tokens t) { int n=_count(t); int[] a=new int[n]; for(int i=0;i<n;i++) a[i]=_readInt(t); return a; }\n  static long[] _readLongArray(Tokens t) { int n=_count(t); long[] a=new long[n]; for(int i=0;i<n;i++) a[i]=_readLong(t); return a; }\n  static double[] _readDoubleArray(Tokens t) { int n=_count(t); double[] a=new double[n]; for(int i=0;i<n;i++) a[i]=_readDouble(t); return a; }\n  static boolean[] _readBooleanArray(Tokens t) { int n=_count(t); boolean[] a=new boolean[n]; for(int i=0;i<n;i++) a[i]=_readBoolean(t); return a; }\n  static char[] _readCharArray(Tokens t) { int n=_count(t); char[] a=new char[n]; for(int i=0;i<n;i++) a[i]=_readChar(t); return a; }\n  static String[] _readStringArray(Tokens t) { int n=_count(t); String[] a=new String[n]; for(int i=0;i<n;i++) a[i]=_readString(t); return a; }\n  static int[][] _readIntMatrix(Tokens t) { int n=_count(t); int[][] a=new int[n][]; for(int i=0;i<n;i++) a[i]=_readIntArray(t); return a; }\n  static char[][] _readCharMatrix(Tokens t) { int n=_count(t); char[][] a=new char[n][]; for(int i=0;i<n;i++) a[i]=_readCharArray(t); return a; }\n  static String[][] _readStringMatrix(Tokens t) { int n=_count(t); String[][] a=new String[n][]; for(int i=0;i<n;i++) a[i]=_readStringArray(t); return a; }\n  static Integer[] _readTreeValues(Tokens t) { int n=_count(t); Integer[] a=new Integer[n]; for(int i=0;i<n;i++){String v=t.next();a[i]=v.equals("x")?null:Integer.valueOf(v);}return a; }\n  static TreeNode _tree(Integer[] a) { if(a.length==0||a[0]==null) return null; TreeNode[] nodes=new TreeNode[a.length];for(int i=0;i<a.length;i++)if(a[i]!=null)nodes[i]=new TreeNode(a[i]);for(int i=0;i<nodes.length;i++)if(nodes[i]!=null){int l=2*i+1,r=2*i+2;if(l<nodes.length)nodes[i].left=nodes[l];if(r<nodes.length)nodes[i].right=nodes[r];}return nodes[0]; }\n  static ListNode _list(int[] a) { ListNode h=new ListNode(0),p=h;for(int v:a){p.next=new ListNode(v);p=p.next;}return h.next; }\n  static String _quote(String s) { return "\\\""+s.replace("\\\\","\\\\\\\\").replace("\\\"","\\\\\\\"").replace("\\n","\\\\n").replace("\\r","\\\\r").replace("\\t","\\\\t")+"\\\""; }\n  static String _json(Object o) { if(o==null)return "null"; if(o instanceof String||o instanceof Character)return _quote(String.valueOf(o)); if(o instanceof Boolean||o instanceof Number)return String.valueOf(o); if(o instanceof TreeNode){ java.util.ArrayList<Object>a=new java.util.ArrayList<>();java.util.LinkedList<TreeNode>q=new java.util.LinkedList<>();q.add((TreeNode)o);while(!q.isEmpty()){TreeNode n=q.remove();a.add(n==null?null:n.val);if(n!=null){q.add(n.left);q.add(n.right);}}while(!a.isEmpty()&&a.get(a.size()-1)==null)a.remove(a.size()-1);return _json(a); } if(o instanceof ListNode){java.util.ArrayList<Object>a=new java.util.ArrayList<>();for(ListNode n=(ListNode)o;n!=null;n=n.next)a.add(n.val);return _json(a);} java.util.ArrayList<String>a=new java.util.ArrayList<>();if(o instanceof java.util.Collection<?>)for(Object v:(java.util.Collection<?>)o)a.add(_json(v));else if(o.getClass().isArray())for(int i=0;i<java.lang.reflect.Array.getLength(o);i++)a.add(_json(java.lang.reflect.Array.get(o,i)));else return _quote(String.valueOf(o));return "["+String.join(",",a)+"]"; }\n  public static void main(String[] args) throws Exception { Tokens _input=new Tokens();\n    ${declarations.join("\n    ")}\n    Solution solution=new Solution(); ${invoke} System.out.println(${output});\n  }\n}\n`;
}

function cppRead(type: TypeNode, tokens: string): string {
  if (isNode(type, "treenode")) return `_tree(_readTreeValues(${tokens}))`;
  if (isNode(type, "listnode"))
    return `_list(_readArray<int>([&](){return _readInt(${tokens});}, ${tokens}))`;
  if (type.kind === "array")
    return `_readArray<${cppType(type.item)}>([&](){return ${cppRead(type.item, tokens)};}, ${tokens})`;
  switch (type.name) {
    case "string":
      return `_readString(${tokens})`;
    case "character":
      return `_readString(${tokens})[0]`;
    case "boolean":
      return `_readInt(${tokens}) != 0`;
    case "double":
      return `stod(_next(${tokens}))`;
    case "long":
      return `stoll(_next(${tokens}))`;
    default:
      return `_readInt(${tokens})`;
  }
}

function cppHarness(signature: FunctionSignature): string {
  const methodName = methodNameForLanguage(signature, "cpp");
  const declarations = signature.parameters.map(
    (parameter) =>
      `${cppType(parseType(parameter.type))} ${parameter.name} = ${cppRead(parseType(parameter.type), "_input")};`,
  );
  const args = signature.parameters.map((parameter) => parameter.name).join(", ");
  const isVoid = signature.returnType.toLowerCase() === "void";
  const result = isVoid ? (signature.parameters[0]?.name ?? "0") : "_result";
  const invoke = isVoid
    ? `solution.${methodName}(${args}); auto _result = ${result};`
    : `auto _result = solution.${methodName}(${args});`;
  const output = signature.mode === "raw" ? "_result" : `_json(${result})`;
  return `\n#include <bits/stdc++.h>\nusing namespace std;\nstruct TreeNode { int val; TreeNode *left=nullptr,*right=nullptr; TreeNode(int v):val(v){} };\nstruct ListNode { int val; ListNode *next=nullptr; ListNode(int v):val(v){} };\nstatic vector<string> _tokens; static size_t _cursor=0; static string _next(const string&) { return _tokens.at(_cursor++); }\nstatic string _unb64(const string&s){static const string t="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";string o;vector<int>d(256,-1);for(int i=0;i<64;i++)d[(unsigned char)t[i]]=i;int v=0,b=-8;for(unsigned char c:s){if(c=='=')break;if(d[c]<0)continue;v=(v<<6)+d[c];b+=6;if(b>=0){o.push_back(char((v>>b)&255));b-=8;}}return o;}\nstatic int _readInt(size_t){return stoi(_next(""));} static string _readString(size_t){return _unb64(_next(""));}\ntemplate<class T,class F> static vector<T> _readArray(F f,size_t){int n=_readInt(0);vector<T>a;for(int i=0;i<n;i++)a.push_back(f());return a;}\nstatic TreeNode* _tree(vector<int> a){if(a.empty()||a[0]==INT_MIN)return nullptr;vector<TreeNode*>n(a.size());for(size_t i=0;i<a.size();i++)if(a[i]!=INT_MIN)n[i]=new TreeNode(a[i]);for(size_t i=0;i<n.size();i++)if(n[i]){size_t l=2*i+1,r=2*i+2;if(l<n.size())n[i]->left=n[l];if(r<n.size())n[i]->right=n[r];}return n[0];} static vector<int> _readTreeValues(size_t){int n=_readInt(0);vector<int>a;for(int i=0;i<n;i++){auto t=_next("");a.push_back(t=="x"?INT_MIN:stoi(t));}return a;} static ListNode* _list(vector<int>a){ListNode h(0),*p=&h;for(int x:a){p->next=new ListNode(x);p=p->next;}return h.next;}\nstatic string _quote(const string&s){string o="\\\"";for(char c:s){if(c=='\\\\'||c=='\\\"')o+='\\\\';if(c=='\\n'){o+="\\\\n";continue;}if(c=='\\r'){o+="\\\\r";continue;}if(c=='\\t'){o+="\\\\t";continue;}o+=c;}return o+"\\\"";} static string _json(const string&s){return _quote(s);} static string _json(const char*s){return _quote(s);} static string _json(char c){return _quote(string(1,c));} static string _json(bool b){return b?"true":"false";} template<class T>static string _json(T v){return to_string(v);} template<class T>static string _json(const vector<T>&a){string o="[";for(size_t i=0;i<a.size();i++){if(i)o+=",";o+=_json(a[i]);}return o+"]";} static string _json(TreeNode*n){vector<string>v;if(!n)return "[]";queue<TreeNode*>q;q.push(n);while(!q.empty()){auto x=q.front();q.pop();if(x){v.push_back(to_string(x->val));q.push(x->left);q.push(x->right);}else v.push_back("null");}while(!v.empty()&&v.back()=="null")v.pop_back();string o="[";for(size_t i=0;i<v.size();i++){if(i)o+=",";o+=v[i];}return o+"]";} static string _json(ListNode*n){vector<int>v;for(;n;n=n->next)v.push_back(n->val);return _json(v);}\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);string token;while(cin>>token)_tokens.push_back(token);size_t _input=0;\n${declarations.join("\n")}\nSolution solution; ${invoke} cout << ${output} << '\\n'; return 0; }\n`;
}

function rustRead(type: TypeNode, tokens: string): string {
  if (isNode(type, "treenode")) return `read_tree(${tokens})`;
  if (isNode(type, "listnode")) return `read_list(${tokens})`;
  if (type.kind === "array") return `read_vec_${rustReadName(type.item)}(${tokens})`;
  return `read_${rustReadName(type)}(${tokens})`;
}

function rustReadName(type: TypeNode): string {
  if (type.kind === "array") return `vec_${rustReadName(type.item)}`;
  switch (type.name) {
    case "integer":
      return "i32";
    case "long":
      return "i64";
    case "double":
      return "f64";
    case "boolean":
      return "bool";
    case "string":
      return "string";
    case "character":
      return "char";
    default:
      return "string";
  }
}

function rustReadHelpers(signature: FunctionSignature): string {
  const needed = new Map<string, TypeNode>();
  const add = (type: TypeNode) => {
    const name = rustReadName(type);
    if (needed.has(name)) return;
    needed.set(name, type);
    if (type.kind === "array") add(type.item);
  };
  signature.parameters.forEach((parameter) => add(parseType(parameter.type)));
  const hasType = (type: TypeNode, name: string): boolean =>
    type.kind === "array" ? hasType(type.item, name) : type.name === name;
  const parameterTypes = signature.parameters.map((parameter) => parseType(parameter.type));
  if (
    parameterTypes.some(
      (type) => hasType(type, "treenode") || hasType(type, "listnode") || hasArray(type),
    )
  ) {
    add({ kind: "scalar", name: "integer" });
  }
  if (parameterTypes.some((type) => hasType(type, "character")))
    add({ kind: "scalar", name: "string" });
  const functions: string[] = [];
  for (const [name, type] of needed) {
    if (type.kind === "array") {
      functions.push(
        `fn read_${name}(t: &mut Tokens) -> ${rustType(type)} { let n=read_i32(t).max(0) as usize; let mut a=Vec::with_capacity(n); for _ in 0..n { a.push(${rustRead(type.item, "t")}); } a }`,
      );
    } else if (type.name === "string")
      functions.push(
        `fn read_string(t:&mut Tokens)->String { String::from_utf8(decode64(&t.next())).unwrap_or_default() }`,
      );
    else if (type.name === "character")
      functions.push(
        `fn read_char(t:&mut Tokens)->char { read_string(t).chars().next().unwrap_or('\\0') }`,
      );
    else if (type.name === "boolean")
      functions.push(`fn read_bool(t:&mut Tokens)->bool { t.next()=="1" }`);
    else if (type.name === "integer")
      functions.push(`fn read_i32(t:&mut Tokens)->i32 { t.next().parse().unwrap_or_default() }`);
    else if (type.name === "long")
      functions.push(`fn read_i64(t:&mut Tokens)->i64 { t.next().parse().unwrap_or_default() }`);
    else if (type.name === "double")
      functions.push(`fn read_f64(t:&mut Tokens)->f64 { t.next().parse().unwrap_or_default() }`);
  }
  return functions.join("\n");
}

function hasArray(type: TypeNode): boolean {
  return type.kind === "array";
}

function rustHarness(signature: FunctionSignature, source: string): string {
  const methodName = methodNameForLanguage(signature, "rust");
  const hasReceiver = new RegExp(`fn\\s+${methodName}\\s*\\(\\s*&(?:mut\\s+)?self\\b`).test(source);
  const declarations = signature.parameters.map(
    (parameter) =>
      `let mut ${parameter.name} = ${rustRead(parseType(parameter.type), "&mut tokens")};`,
  );
  const isVoid = signature.returnType.toLowerCase() === "void";
  const args = signature.parameters
    .map((parameter) => {
      const type = parseType(parameter.type);
      return isVoid && type.kind === "array" ? `&mut ${parameter.name}` : parameter.name;
    })
    .join(", ");
  const callee = hasReceiver ? `solution.${methodName}` : `Solution::${methodName}`;
  const invoke = isVoid
    ? `${callee}(${args}); let _result = ${signature.parameters[0]?.name ?? "()"};`
    : `let _result = ${callee}(${args});`;
  const output =
    signature.mode === "raw"
      ? "_result"
      : isVoid
        ? `_json_value(&_result)`
        : `_json_value(&_result)`;
  const needsTree =
    signature.parameters.some((p) => /TreeNode/i.test(p.type)) ||
    /TreeNode/i.test(signature.returnType);
  const needsList =
    signature.parameters.some((p) => /ListNode/i.test(p.type)) ||
    /ListNode/i.test(signature.returnType);
  return `\nuse std::io::{self, Read};\nstruct Tokens { values: Vec<String>, index: usize } impl Tokens { fn next(&mut self)->String { let v=self.values.get(self.index).cloned().unwrap_or_default();self.index+=1;v } }\nfn decode64(s:&str)->Vec<u8>{let mut out=Vec::new();let mut val=0u32;let mut bits=0;for c in s.bytes(){let d=match c{b'A'..=b'Z'=>(c-b'A') as u32,b'a'..=b'z'=>(c-b'a'+26) as u32,b'0'..=b'9'=>(c-b'0'+52) as u32,b'+'=>62,b'/'=>63,_=>continue};val=(val<<6)|d;bits+=6;if bits>=8{bits-=8;out.push(((val>>bits)&255) as u8);}}out}\nfn json_string(s:&str)->String{format!("\\\"{}\\\"",s.chars().flat_map(|c|match c{'\\\"'=>"\\\\\\\"".chars().collect::<Vec<_>>(),'\\\\'=>"\\\\\\\\".chars().collect(),'\\n'=>"\\\\n".chars().collect(),'\\r'=>"\\\\r".chars().collect(),'\\t'=>"\\\\t".chars().collect(),_=>vec![c]}).collect::<String>())}\ntrait JsonValue{fn to_json(&self)->String;} impl JsonValue for i32{fn to_json(&self)->String{self.to_string()}} impl JsonValue for i64{fn to_json(&self)->String{self.to_string()}} impl JsonValue for f64{fn to_json(&self)->String{self.to_string()}} impl JsonValue for bool{fn to_json(&self)->String{self.to_string()}} impl JsonValue for String{fn to_json(&self)->String{json_string(self)}} impl JsonValue for char{fn to_json(&self)->String{json_string(&self.to_string())}} impl<T:JsonValue> JsonValue for Vec<T>{fn to_json(&self)->String{format!("[{}]",self.iter().map(|x|x.to_json()).collect::<Vec<_>>().join(","))}}\nfn _json_value<T:JsonValue>(v:&T)->String{v.to_json()}\n${rustReadHelpers(signature)}\n${needsTree ? `struct TreeNode { val:i32, left:std::option::Option<std::rc::Rc<std::cell::RefCell<TreeNode>>>, right:std::option::Option<std::rc::Rc<std::cell::RefCell<TreeNode>>> } fn read_tree(t:&mut Tokens)->std::option::Option<std::rc::Rc<std::cell::RefCell<TreeNode>>>{let n=read_i32(t).max(0) as usize;let mut vals=Vec::new();for _ in 0..n{let s=t.next();vals.push(if s=="x"{None}else{s.parse::<i32>().ok()});}fn build(v:&[Option<i32>],i:usize)->std::option::Option<std::rc::Rc<std::cell::RefCell<TreeNode>>>{if i>=v.len(){return None}let x=v[i]?;Some(std::rc::Rc::new(std::cell::RefCell::new(TreeNode{val:x,left:build(v,2*i+1),right:build(v,2*i+2)})))}build(&vals,0)} impl JsonValue for std::option::Option<std::rc::Rc<std::cell::RefCell<TreeNode>>>{fn to_json(&self)->String{let mut vals=Vec::<Option<i32>>::new();let mut q=std::collections::VecDeque::new();q.push_back(self.clone());while let Some(entry)=q.pop_front(){if let Some(node)=entry{let node=node.borrow();vals.push(Some(node.val));q.push_back(node.left.clone());q.push_back(node.right.clone())}else{vals.push(None)}}while vals.last()==Some(&None){vals.pop();}format!("[{}]",vals.iter().map(|v|v.map(|x|x.to_string()).unwrap_or_else(||"null".into())).collect::<Vec<_>>().join(","))}}` : ""}\n${needsList ? `#[derive(Clone)] struct ListNode { val:i32, next:Option<Box<ListNode>> } fn read_list(t:&mut Tokens)->Option<Box<ListNode>>{let n=read_i32(t).max(0) as usize;let mut vals=Vec::new();for _ in 0..n{vals.push(read_i32(t));}let mut head=None;for v in vals.into_iter().rev(){head=Some(Box::new(ListNode{val:v,next:head}));}head} impl JsonValue for Option<Box<ListNode>>{fn to_json(&self)->String{let mut vals=Vec::new();let mut node=self.as_deref();while let Some(n)=node{vals.push(n.val.to_string());node=n.next.as_deref();}format!("[{}]",vals.join(","))}}` : ""}\nfn main(){let mut input=String::new();io::stdin().read_to_string(&mut input).unwrap();let mut tokens=Tokens{values:input.split_whitespace().map(str::to_string).collect(),index:0};\n${declarations.join("\n")}\n${hasReceiver ? "let solution=Solution;" : ""} ${invoke} println!("{}", ${output});}\n`;
}

/** Appends the hidden input/return adapter to the editable LeetCode-style solution. */
export function buildFunctionProgram(
  source: string,
  signature: FunctionSignature,
  language: ProgrammingLanguage,
): string {
  if (signature.mode === "raw") {
    // SQL/design tasks receive their complete fixture as one string argument and return raw JSON.
  }
  switch (language) {
    case "javascript":
      return `${jsPrelude(signature)}\n${source}\n${jsHarness(signature, source)}`;
    case "python":
      return `${pythonPrelude(signature)}\n${source}\n${pythonHarness(signature)}`;
    case "java":
      return `${javaPrelude(signature)}\n${source}\n${javaHarness(signature)}`;
    case "cpp": {
      const harness = cppHarness(signature);
      return `${cppHarnessPrelude(signature)}\n${source}\n${harness.slice(harness.indexOf("static vector<string>"))}`;
    }
    case "rust": {
      const needsStruct = !/\bstruct\s+Solution\b/.test(source);
      return `#![allow(dead_code, unused_mut)]\n${needsStruct ? "struct Solution;\n" : ""}${source}\n${rustHarness(signature, source)}`;
    }
  }
}

function jsPrelude(signature: FunctionSignature): string {
  const needsTree =
    signature.parameters.some((parameter) => /TreeNode/i.test(parameter.type)) ||
    /TreeNode/i.test(signature.returnType);
  const needsList =
    signature.parameters.some((parameter) => /ListNode/i.test(parameter.type)) ||
    /ListNode/i.test(signature.returnType);
  return `${needsTree ? "class TreeNode { constructor(val){this.val=val;this.left=null;this.right=null;} }\n" : ""}${needsList ? "class ListNode { constructor(val){this.val=val;this.next=null;} }\n" : ""}`;
}

function pythonPrelude(signature: FunctionSignature): string {
  const needsTree =
    signature.parameters.some((parameter) => /TreeNode/i.test(parameter.type)) ||
    /TreeNode/i.test(signature.returnType);
  const needsList =
    signature.parameters.some((parameter) => /ListNode/i.test(parameter.type)) ||
    /ListNode/i.test(signature.returnType);
  return `from typing import List, Optional\n${needsTree ? "class TreeNode:\n    def __init__(self, val=0, left=None, right=None): self.val, self.left, self.right = val, left, right\n" : ""}${needsList ? "class ListNode:\n    def __init__(self, val=0, next=None): self.val, self.next = val, next\n" : ""}`;
}

function javaPrelude(signature: FunctionSignature): string {
  void signature;
  return "import java.util.*;\nclass TreeNode { int val; TreeNode left,right; TreeNode(int v){val=v;} }\nclass ListNode { int val; ListNode next; ListNode(int v){val=v;} }";
}

function cppHarnessPrelude(signature: FunctionSignature): string {
  void signature;
  return "#include <bits/stdc++.h>\nusing namespace std;\nstruct TreeNode { int val; TreeNode* left=nullptr; TreeNode* right=nullptr; TreeNode(int v):val(v){} };\nstruct ListNode { int val; ListNode* next=nullptr; ListNode(int v):val(v){} };";
}

export function starterForQuestion(
  question: Question,
  language: ProgrammingLanguage,
  snippet?: string,
): string {
  const leetcodeSnippet = snippet ?? question.starterSnippets?.[language];
  if (question.functionSignature)
    return createFunctionStarter(question.functionSignature, language, leetcodeSnippet);
  return leetcodeSnippet ?? question.starterCode[language] ?? "";
}
