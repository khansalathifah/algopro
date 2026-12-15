/**
 * PercabanganC — Application Logic (ES6+)
 * Mengelola navigasi SPA, syntax highlighting C, video tutorial,
 * simulator kasus nilai, mesin kuis Drill & Practice, dan evaluasi hasil.
 */

(() => {
  'use strict';

  const POINTS_PER_QUESTION = 20;
  const LEVEL_ORDER = ['level1', 'level2', 'level3'];

  const SYNTAX_DETAILS = {
    if: {
      title: 'Contoh Pola if (Kondisi Utama):',
      code: `if (suhu > 35) {\n    printf("Cuaca sangat panas!");\n}`,
      note: 'Blok di dalam kurung kurawal { } hanya dijalankan apabila kondisi bernilai benar (true). Setiap rangkaian percabangan selalu diawali oleh if.'
    },
    elseif: {
      title: 'Contoh Pola else if (Kondisi Alternatif):',
      code: `if (suhu > 35) {\n    printf("Panas");\n} else if (suhu >= 22) {\n    printf("Sejuk");\n}`,
      note: 'Diperiksa berurutan hanya jika kondisi di atasnya bernilai false. Perhatikan penulisan "else if" di Bahasa C harus dipisah spasi.'
    },
    else: {
      title: 'Contoh Pola else (Fallback Tanpa Syarat):',
      code: `if (suhu >= 22) {\n    printf("Hangat");\n} else {\n    printf("Dingin");\n}`,
      note: 'Tidak memiliki kondisi dalam tanda kurung ( ). Blok else otomatis dieksekusi jika semua kondisi if dan else if di atasnya bernilai salah.'
    }
  };

  const state = {
    currentPage: 'beranda',
    currentLevelId: 'level1',
    questions: [],
    currentIndex: 0,
    selectedOption: null,
    isSubmitted: false,
    score: 0,
    correctCount: 0,
    wrongCount: 0,
    drillMode: 'quiz',
    codingIndex: 0,
    codingDrafts: {},
    codingSolved: {},
    codingScore: 0
  };

  // =========================================================================
  // Mesin Interpreter / Evaluator Kode C Berbasis JavaScript (Client-Side)
  // =========================================================================
  const CInterpreter = (() => {
    function tokenize(source) {
      const tokens = [];
      let i = 0;
      let line = 1;
      const len = source.length;

      while (i < len) {
        const ch = source[i];

        if (ch === '\n') {
          line += 1;
          i += 1;
          continue;
        }
        if (ch === ' ' || ch === '\t' || ch === '\r') {
          i += 1;
          continue;
        }

        // Komentar satu baris //
        if (ch === '/' && source[i + 1] === '/') {
          while (i < len && source[i] !== '\n') i += 1;
          continue;
        }

        // Komentar multi-baris /* ... */
        if (ch === '/' && source[i + 1] === '*') {
          const startLine = line;
          i += 2;
          let closed = false;
          while (i < len) {
            if (source[i] === '\n') line += 1;
            if (source[i] === '*' && source[i + 1] === '/') {
              i += 2;
              closed = true;
              break;
            }
            i += 1;
          }
          if (!closed) {
            throw new Error(`Kesalahan sintaks (baris ${startLine}): Komentar /* tidak ditutup dengan */.`);
          }
          continue;
        }

        // Preprocessor (#include ...)
        if (ch === '#') {
          while (i < len && source[i] !== '\n') i += 1;
          continue;
        }

        // String literal "..."
        if (ch === '"') {
          const startLine = line;
          i += 1;
          let strVal = '';
          let closed = false;
          while (i < len) {
            const c = source[i];
            if (c === '\n') {
              throw new Error(`Kesalahan sintaks (baris ${startLine}): Tanda kutip ganda (") belum ditutup.`);
            }
            if (c === '\\' && i + 1 < len) {
              const next = source[i + 1];
              if (next === 'n') strVal += '\n';
              else if (next === 't') strVal += '\t';
              else if (next === '"') strVal += '"';
              else if (next === '\\') strVal += '\\';
              else strVal += next;
              i += 2;
              continue;
            }
            if (c === '"') {
              i += 1;
              closed = true;
              break;
            }
            strVal += c;
            i += 1;
          }
          if (!closed) {
            throw new Error(`Kesalahan sintaks (baris ${startLine}): Tanda kutip ganda (") belum ditutup.`);
          }
          tokens.push({ type: 'STRING', value: strVal, line: startLine });
          continue;
        }

        // Angka int atau float
        if (/\d/.test(ch) || (ch === '.' && /\d/.test(source[i + 1] || ''))) {
          const start = i;
          let hasDot = false;
          while (i < len && (/\d/.test(source[i]) || (!hasDot && source[i] === '.'))) {
            if (source[i] === '.') hasDot = true;
            i += 1;
          }
          // Abaikan sufiks f pada float literal (misal 36.5f)
          if ((source[i] === 'f' || source[i] === 'F') && hasDot) {
            i += 1;
          }
          const raw = source.slice(start, i).replace(/[fF]$/, '');
          tokens.push({ type: 'NUMBER', value: Number(raw), isFloat: hasDot, line });
          continue;
        }

        // Identifier / Keyword
        if (/[a-zA-Z_]/.test(ch)) {
          const start = i;
          while (i < len && /[a-zA-Z0-9_]/.test(source[i])) i += 1;
          const ident = source.slice(start, i);
          if (ident === 'elseif' || ident === 'elif') {
            throw new Error(
              `Kesalahan sintaks (baris ${line}): Di Bahasa C gunakan "else if" (dipisah spasi), bukan "${ident}".`
            );
          }
          tokens.push({ type: 'IDENT', value: ident, line });
          continue;
        }

        // Operator 2 karakter
        const twoChar = source.slice(i, i + 2);
        if (['>=', '<=', '==', '!=', '&&', '||'].includes(twoChar)) {
          tokens.push({ type: 'OP', value: twoChar, line });
          i += 2;
          continue;
        }

        // Operator 1 karakter
        if ('=><!+-*/%'.includes(ch)) {
          tokens.push({ type: 'OP', value: ch, line });
          i += 1;
          continue;
        }

        // Tanda baca
        if ('{}();,'.includes(ch)) {
          tokens.push({ type: 'PUNCT', value: ch, line });
          i += 1;
          continue;
        }

        throw new Error(`Karakter tidak dikenali "${ch}" pada baris ${line}.`);
      }

      return tokens;
    }

    function checkBalancedDelimiters(tokens) {
      const parenStack = [];
      const braceStack = [];

      for (const tok of tokens) {
        if (tok.type === 'PUNCT') {
          if (tok.value === '(') parenStack.push(tok.line);
          else if (tok.value === ')') {
            if (parenStack.length === 0) {
              throw new Error(`Kesalahan sintaks (baris ${tok.line}): Kurung tutup ")" berlebih tanpa pembuka "(".`);
            }
            parenStack.pop();
          } else if (tok.value === '{') braceStack.push(tok.line);
          else if (tok.value === '}') {
            if (braceStack.length === 0) {
              throw new Error(`Kesalahan sintaks (baris ${tok.line}): Kurung kurawal tutup "}" berlebih tanpa pembuka "{".`);
            }
            braceStack.pop();
          }
        }
      }

      if (parenStack.length > 0) {
        throw new Error(`Kesalahan sintaks (baris ${parenStack[parenStack.length - 1]}): Kurung "(" belum ditutup dengan ")".`);
      }
      if (braceStack.length > 0) {
        throw new Error(`Kesalahan sintaks (baris ${braceStack[braceStack.length - 1]}): Kurung kurawal "{" belum ditutup dengan "}".`);
      }
    }

    function parseProgram(tokens) {
      let pos = 0;

      const peek = (offset = 0) => tokens[pos + offset] || null;
      const consume = () => tokens[pos++];
      const match = (type, value) => {
        const t = peek();
        if (t && t.type === type && (value === undefined || t.value === value)) {
          pos += 1;
          return t;
        }
        return null;
      };

      const expectSemicolon = (contextLabel, refLine) => {
        if (!match('PUNCT', ';')) {
          const nearLine = peek() ? peek().line : refLine;
          throw new Error(
            `Kesalahan sintaks (baris ${refLine || nearLine}): Lupa tanda titik koma ";" setelah ${contextLabel}.`
          );
        }
      };

      function parseExpression() {
        return parseOr();
      }

      function parseOr() {
        let left = parseAnd();
        while (match('OP', '||')) {
          const right = parseAnd();
          left = { kind: 'Binary', op: '||', left, right };
        }
        return left;
      }

      function parseAnd() {
        let left = parseEquality();
        while (match('OP', '&&')) {
          const right = parseEquality();
          left = { kind: 'Binary', op: '&&', left, right };
        }
        return left;
      }

      function parseEquality() {
        let left = parseRelational();
        while (peek() && peek().type === 'OP' && (peek().value === '==' || peek().value === '!=')) {
          const op = consume().value;
          const right = parseRelational();
          left = { kind: 'Binary', op, left, right };
        }
        return left;
      }

      function parseRelational() {
        let left = parseAdditive();
        while (
          peek() &&
          peek().type === 'OP' &&
          ['<', '<=', '>', '>='].includes(peek().value)
        ) {
          const op = consume().value;
          const right = parseAdditive();
          left = { kind: 'Binary', op, left, right };
        }
        return left;
      }

      function parseAdditive() {
        let left = parseMultiplicative();
        while (peek() && peek().type === 'OP' && (peek().value === '+' || peek().value === '-')) {
          const op = consume().value;
          const right = parseMultiplicative();
          left = { kind: 'Binary', op, left, right };
        }
        return left;
      }

      function parseMultiplicative() {
        let left = parseUnary();
        while (
          peek() &&
          peek().type === 'OP' &&
          (peek().value === '*' || peek().value === '/' || peek().value === '%')
        ) {
          const op = consume().value;
          const right = parseUnary();
          left = { kind: 'Binary', op, left, right };
        }
        return left;
      }

      function parseUnary() {
        if (peek() && peek().type === 'OP' && ['!', '-', '+'].includes(peek().value)) {
          const op = consume().value;
          const arg = parseUnary();
          return { kind: 'Unary', op, arg };
        }
        return parsePrimary();
      }

      function parsePrimary() {
        const t = peek();
        if (!t) {
          throw new Error('Kesalahan sintaks: Ekspresi tidak lengkap.');
        }
        if (t.type === 'NUMBER') {
          consume();
          return { kind: 'Literal', value: t.value, varType: t.isFloat ? 'float' : 'int' };
        }
        if (t.type === 'IDENT') {
          consume();
          return { kind: 'Identifier', name: t.value, line: t.line };
        }
        if (t.type === 'PUNCT' && t.value === '(') {
          consume();
          const expr = parseExpression();
          if (!match('PUNCT', ')')) {
            throw new Error(`Kesalahan sintaks (baris ${t.line}): Kurung ")" belum ditutup pada ekspresi.`);
          }
          return expr;
        }
        throw new Error(`Kesalahan sintaks (baris ${t.line}): Token "${t.value}" tidak valid di dalam ekspresi.`);
      }

      function parseConditionInParens(keywordLabel, kwLine) {
        if (!match('PUNCT', '(')) {
          throw new Error(
            `Kesalahan sintaks (baris ${kwLine}): Setelah "${keywordLabel}" wajib diikuti kondisi dalam tanda kurung "(...)".`
          );
        }

        // Cek penggunaan assignment '=' tunggal di dalam kondisi (...) sebelum parsing
        let scan = pos;
        let depth = 1;
        while (scan < tokens.length && depth > 0) {
          const st = tokens[scan];
          if (st.type === 'PUNCT' && st.value === '(') depth += 1;
          else if (st.type === 'PUNCT' && st.value === ')') depth -= 1;
          else if (st.type === 'OP' && st.value === '=') {
            throw new Error(
              `Kesalahan logika/sintaks (baris ${st.line}): Ditemukan "=" (assignment) di dalam kondisi ${keywordLabel}. Gunakan "==" untuk membandingkan kesamaan!`
            );
          }
          scan += 1;
        }

        if (peek() && peek().type === 'PUNCT' && peek().value === ')') {
          throw new Error(`Kesalahan sintaks (baris ${kwLine}): Kondisi di dalam ${keywordLabel} (...) tidak boleh kosong.`);
        }

        const cond = parseExpression();
        if (!match('PUNCT', ')')) {
          throw new Error(`Kesalahan sintaks (baris ${kwLine}): Kondisi ${keywordLabel} harus ditutup dengan ")".`);
        }
        return cond;
      }

      function parseBlockOrSingleStatement() {
        if (match('PUNCT', '{')) {
          const stmts = [];
          while (peek() && !(peek().type === 'PUNCT' && peek().value === '}')) {
            stmts.push(parseStatement());
          }
          if (!match('PUNCT', '}')) {
            throw new Error('Kesalahan sintaks: Kurung kurawal "}" penutup blok tidak ditemukan.');
          }
          return stmts;
        }
        return [parseStatement()];
      }

      function parseIfStatement() {
        const ifTok = consume(); // 'if'
        const condition = parseConditionInParens('if', ifTok.line);

        if (peek() && peek().type === 'PUNCT' && peek().value === ';') {
          throw new Error(
            `Kesalahan sintaks (baris ${peek().line}): Hapus tanda titik koma ";" tepat setelah "if (...)" agar blok percabangan tidak dilewati.`
          );
        }

        const thenBody = parseBlockOrSingleStatement();
        const elseIfBranches = [];
        let elseBody = null;

        while (peek() && peek().type === 'IDENT' && peek().value === 'else') {
          const elseTok = consume();
          if (peek() && peek().type === 'IDENT' && peek().value === 'if') {
            const elifTok = consume();
            const elifCond = parseConditionInParens('else if', elifTok.line);
            if (peek() && peek().type === 'PUNCT' && peek().value === ';') {
              throw new Error(
                `Kesalahan sintaks (baris ${peek().line}): Hapus tanda titik koma ";" tepat setelah "else if (...)".`
              );
            }
            const elifBody = parseBlockOrSingleStatement();
            elseIfBranches.push({ condition: elifCond, body: elifBody });
          } else {
            if (peek() && peek().type === 'PUNCT' && peek().value === '(') {
              throw new Error(
                `Kesalahan sintaks (baris ${elseTok.line}): Blok "else" tidak boleh memiliki kondisi (...). Gunakan "else if (...)" jika ingin memberi syarat.`
              );
            }
            if (peek() && peek().type === 'PUNCT' && peek().value === ';') {
              throw new Error(
                `Kesalahan sintaks (baris ${peek().line}): Hapus tanda titik koma ";" setelah "else".`
              );
            }
            elseBody = parseBlockOrSingleStatement();
            break;
          }
        }

        return { kind: 'IfStmt', condition, thenBody, elseIfBranches, elseBody };
      }

      function parseStatement() {
        const t = peek();
        if (!t) throw new Error('Kesalahan sintaks: Akhir kode tidak terduga.');

        // Deklarasi variabel int / float / double
        if (t.type === 'IDENT' && ['int', 'float', 'double'].includes(t.value)) {
          const typeTok = consume();
          const varType = typeTok.value === 'int' ? 'int' : 'float';
          const declarations = [];

          while (true) {
            const nameTok = peek();
            if (!nameTok || nameTok.type !== 'IDENT') {
              throw new Error(`Kesalahan sintaks (baris ${typeTok.line}): Nama variabel tidak valid setelah "${typeTok.value}".`);
            }
            consume();

            let initExpr = null;
            if (match('OP', '=')) {
              initExpr = parseExpression();
            }
            declarations.push({ name: nameTok.value, varType, initExpr, line: nameTok.line });
            if (!match('PUNCT', ',')) break;
          }

          expectSemicolon(`deklarasi variabel`, declarations[declarations.length - 1].line);
          return { kind: 'VarDecl', declarations };
        }

        // Percabangan if / else if / else
        if (t.type === 'IDENT' && t.value === 'if') {
          return parseIfStatement();
        }

        if (t.type === 'IDENT' && t.value === 'else') {
          throw new Error(`Kesalahan sintaks (baris ${t.line}): Ditemukan "else" tanpa pasangan "if" sebelumnya.`);
        }

        // Pemanggilan printf(...)
        if (t.type === 'IDENT' && t.value === 'printf') {
          const fnTok = consume();
          if (!match('PUNCT', '(')) {
            throw new Error(`Kesalahan sintaks (baris ${fnTok.line}): Setelah printf harus diikuti tanda kurung "(".`);
          }
          const fmtTok = peek();
          if (!fmtTok || fmtTok.type !== 'STRING') {
            throw new Error(`Kesalahan sintaks (baris ${fnTok.line}): Argumen pertama printf harus berupa teks dalam tanda kutip "...".`);
          }
          consume();
          const args = [];
          while (match('PUNCT', ',')) {
            args.push(parseExpression());
          }
          if (!match('PUNCT', ')')) {
            throw new Error(`Kesalahan sintaks (baris ${fnTok.line}): Kurung ")" penutup printf belum ada.`);
          }
          expectSemicolon('printf(...)', fnTok.line);
          return { kind: 'PrintfStmt', format: fmtTok.value, args, line: fnTok.line };
        }

        // scanf (beri petunjuk ramah)
        if (t.type === 'IDENT' && t.value === 'scanf') {
          throw new Error(
            `Catatan (baris ${t.line}): Di Live Coding ini input diuji otomatis lewat variabel awal, jadi tidak perlu memakai scanf().`
          );
        }

        // return ...;
        if (t.type === 'IDENT' && t.value === 'return') {
          const retTok = consume();
          let expr = null;
          if (peek() && !(peek().type === 'PUNCT' && peek().value === ';')) {
            expr = parseExpression();
          }
          expectSemicolon('return', retTok.line);
          return { kind: 'ReturnStmt', expr };
        }

        // Assignment variabel (x = ...;)
        if (t.type === 'IDENT' && peek(1) && peek(1).type === 'OP' && peek(1).value === '=') {
          const nameTok = consume();
          consume(); // '='
          const expr = parseExpression();
          expectSemicolon(`assignment "${nameTok.value}"`, nameTok.line);
          return { kind: 'AssignStmt', name: nameTok.value, expr, line: nameTok.line };
        }

        throw new Error(`Kesalahan sintaks (baris ${t.line}): Pernyataan tidak dikenali dekat "${t.value}".`);
      }

      // Cari blok fungsi int main() { ... } atau void main() { ... }
      let mainFound = false;
      while (pos < tokens.length) {
        const cur = peek();
        if (
          cur.type === 'IDENT' &&
          ['int', 'void'].includes(cur.value) &&
          peek(1) &&
          peek(1).type === 'IDENT' &&
          peek(1).value === 'main'
        ) {
          consume(); // int/void
          const mainTok = consume(); // main
          if (!match('PUNCT', '(')) {
            throw new Error(`Kesalahan sintaks (baris ${mainTok.line}): Setelah main harus diikuti "()".`);
          }
          while (peek() && !(peek().type === 'PUNCT' && peek().value === ')')) {
            consume();
          }
          if (!match('PUNCT', ')')) {
            throw new Error(`Kesalahan sintaks (baris ${mainTok.line}): Tanda ")" pada main() belum ditutup.`);
          }
          if (peek() && peek().type !== 'PUNCT') {
            throw new Error(`Kesalahan sintaks (baris ${mainTok.line}): Blok fungsi main() harus dibuka dengan "{".`);
          }
          const body = parseBlockOrSingleStatement();
          mainFound = true;
          return body;
        }
        pos += 1;
      }

      if (!mainFound) {
        throw new Error('Fungsi utama "int main() { ... }" tidak ditemukan dalam kode.');
      }
      return [];
    }

    function evalExpr(node, env) {
      switch (node.kind) {
        case 'Literal':
          return { val: node.value, varType: node.varType };
        case 'Identifier': {
          if (!Object.prototype.hasOwnProperty.call(env, node.name)) {
            throw new Error(`Variabel "${node.name}" (baris ${node.line}) belum dideklarasikan.`);
          }
          return env[node.name];
        }
        case 'Unary': {
          const res = evalExpr(node.arg, env);
          if (node.op === '!') return { val: res.val ? 0 : 1, varType: 'int' };
          if (node.op === '-') return { val: -res.val, varType: res.varType };
          return { val: +res.val, varType: res.varType };
        }
        case 'Binary': {
          if (node.op === '&&') {
            const l = evalExpr(node.left, env);
            if (!l.val) return { val: 0, varType: 'int' };
            const r = evalExpr(node.right, env);
            return { val: r.val ? 1 : 0, varType: 'int' };
          }
          if (node.op === '||') {
            const l = evalExpr(node.left, env);
            if (l.val) return { val: 1, varType: 'int' };
            const r = evalExpr(node.right, env);
            return { val: r.val ? 1 : 0, varType: 'int' };
          }
          const l = evalExpr(node.left, env);
          const r = evalExpr(node.right, env);
          const isFloatResult = l.varType === 'float' || r.varType === 'float';
          switch (node.op) {
            case '+': return { val: l.val + r.val, varType: isFloatResult ? 'float' : 'int' };
            case '-': return { val: l.val - r.val, varType: isFloatResult ? 'float' : 'int' };
            case '*': return { val: l.val * r.val, varType: isFloatResult ? 'float' : 'int' };
            case '/': {
              if (r.val === 0) throw new Error('Kesalahan eksekusi: Pembagian dengan nol (division by zero).');
              const q = l.val / r.val;
              return { val: isFloatResult ? q : Math.trunc(q), varType: isFloatResult ? 'float' : 'int' };
            }
            case '%': {
              if (r.val === 0) throw new Error('Kesalahan eksekusi: Modulo dengan nol.');
              return { val: Math.trunc(l.val) % Math.trunc(r.val), varType: 'int' };
            }
            case '==': return { val: l.val === r.val ? 1 : 0, varType: 'int' };
            case '!=': return { val: l.val !== r.val ? 1 : 0, varType: 'int' };
            case '<':  return { val: l.val < r.val ? 1 : 0, varType: 'int' };
            case '<=': return { val: l.val <= r.val ? 1 : 0, varType: 'int' };
            case '>':  return { val: l.val > r.val ? 1 : 0, varType: 'int' };
            case '>=': return { val: l.val >= r.val ? 1 : 0, varType: 'int' };
            default: return { val: 0, varType: 'int' };
          }
        }
        default:
          return { val: 0, varType: 'int' };
      }
    }

    function formatPrintf(fmt, argValues) {
      let argIdx = 0;
      return fmt.replace(/%(?:\.(\d+))?([dfi%])/g, (full, prec, spec) => {
        if (spec === '%') return '%';
        if (argIdx >= argValues.length) return full;
        const val = Number(argValues[argIdx++]);
        if (spec === 'd' || spec === 'i') return String(Math.trunc(val));
        if (spec === 'f') {
          const digits = prec !== undefined ? Number(prec) : 2;
          return val.toFixed(digits);
        }
        return full;
      });
    }

    function execute(sourceCode, inputOverrides = {}) {
      try {
        const tokens = tokenize(sourceCode);
        checkBalancedDelimiters(tokens);
        const ast = parseProgram(tokens);

        const env = {};
        const declaredNames = new Set();
        const outputs = [];
        let hasBranching = false;
        let shouldReturn = false;

        function runStatements(stmts) {
          for (const stmt of stmts) {
            if (shouldReturn) break;

            if (stmt.kind === 'VarDecl') {
              for (const decl of stmt.declarations) {
                declaredNames.add(decl.name);
                let val = 0;
                if (Object.prototype.hasOwnProperty.call(inputOverrides, decl.name)) {
                  val = inputOverrides[decl.name];
                } else if (decl.initExpr) {
                  val = evalExpr(decl.initExpr, env).val;
                }
                if (decl.varType === 'int') val = Math.trunc(val);
                env[decl.name] = { val, varType: decl.varType };
              }
            } else if (stmt.kind === 'AssignStmt') {
              if (!Object.prototype.hasOwnProperty.call(env, stmt.name)) {
                throw new Error(`Variabel "${stmt.name}" (baris ${stmt.line}) belum dideklarasikan.`);
              }
              let val = evalExpr(stmt.expr, env).val;
              if (env[stmt.name].varType === 'int') val = Math.trunc(val);
              env[stmt.name] = { val, varType: env[stmt.name].varType };
            } else if (stmt.kind === 'IfStmt') {
              hasBranching = true;
              if (evalExpr(stmt.condition, env).val) {
                runStatements(stmt.thenBody);
              } else {
                let matched = false;
                for (const branch of stmt.elseIfBranches) {
                  if (evalExpr(branch.condition, env).val) {
                    runStatements(branch.body);
                    matched = true;
                    break;
                  }
                }
                if (!matched && stmt.elseBody) {
                  runStatements(stmt.elseBody);
                }
              }
            } else if (stmt.kind === 'PrintfStmt') {
              const argVals = stmt.args.map((a) => evalExpr(a, env).val);
              outputs.push(formatPrintf(stmt.format, argVals));
            } else if (stmt.kind === 'ReturnStmt') {
              shouldReturn = true;
              break;
            }
          }
        }

        runStatements(ast);

        for (const reqVar of Object.keys(inputOverrides)) {
          if (!declaredNames.has(reqVar)) {
            return {
              ok: false,
              output: '',
              errors: [
                `Variabel input "${reqVar}" tidak ditemukan. Pastikan Anda tidak menghapus deklarasi variabel "${reqVar}" dari template.`
              ],
              hasBranching
            };
          }
        }

        return {
          ok: true,
          output: outputs.join(''),
          errors: [],
          hasBranching
        };
      } catch (err) {
        return {
          ok: false,
          output: '',
          errors: [err.message || 'Terjadi kesalahan sintaks pada kode C.'],
          hasBranching: false
        };
      }
    }

    return { execute };
  })();

  // =========================================================================
  // Utilitas Keamanan HTML & Syntax Highlighting Bahasa C
  // =========================================================================
  function escapeHtml(text) {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  const C_TOKEN_REGEX =
    /(\/\/.*)|(#include\b)|(<[a-zA-Z0-9_./]+\.h>)|("(?:\\.|[^"\\])*")|(___)|\b(if|else|return|for|while|switch|case|break|default)\b|\b(int|float|double|char|void)\b|\b(main|printf|scanf)\b|\b(\d+)\b|(>=|<=|==|!=|&&|\|\||[=<>!+\-*/%])/g;

  function highlightCLine(rawLine) {
    let result = '';
    let lastIndex = 0;

    C_TOKEN_REGEX.lastIndex = 0;
    let match;
    while ((match = C_TOKEN_REGEX.exec(rawLine)) !== null) {
      if (match.index > lastIndex) {
        result += escapeHtml(rawLine.slice(lastIndex, match.index));
      }

      const token = match[0];
      let cls = '';
      if (match[1]) cls = 'tok-comment';
      else if (match[2]) cls = 'tok-preproc';
      else if (match[3]) cls = 'tok-header';
      else if (match[4]) cls = 'tok-str';
      else if (match[5]) cls = 'tok-blank';
      else if (match[6]) cls = 'tok-kw';
      else if (match[7]) cls = 'tok-type';
      else if (match[8]) cls = 'tok-func';
      else if (match[9]) cls = 'tok-num';
      else if (match[10]) cls = 'tok-op';

      result += `<span class="${cls}">${escapeHtml(token)}</span>`;
      lastIndex = C_TOKEN_REGEX.lastIndex;
    }

    if (lastIndex < rawLine.length) {
      result += escapeHtml(rawLine.slice(lastIndex));
    }

    return result || '&nbsp;';
  }

  function renderCodeBlock(container, codeString, options = {}) {
    if (!container) return;
    const { highlightedLines = [], errorLines = [] } = options;
    const lines = codeString.split('\n');

    container.innerHTML = lines
      .map((line, idx) => {
        const lineNumber = idx + 1;
        const classes = ['code-line'];
        if (highlightedLines.includes(lineNumber)) {
          classes.push('line-highlighted');
        }
        if (errorLines.includes(lineNumber)) {
          classes.push('line-error-highlight');
        }
        return `<div class="${classes.join(' ')}"><span class="line-num">${lineNumber}</span><span class="line-content">${highlightCLine(line)}</span></div>`;
      })
      .join('');
  }

  // =========================================================================
  // Navigasi SPA (#beranda, #materi, #latihan, #hasil)
  // =========================================================================
  function navigateTo(pageId, updateHash = true) {
    const validPages = ['beranda', 'materi', 'latihan', 'hasil'];
    const target = validPages.includes(pageId) ? pageId : 'beranda';
    state.currentPage = target;

    document.querySelectorAll('.page-section').forEach((sec) => {
      sec.classList.toggle('active', sec.id === `page-${target}`);
    });

    const navActiveTarget = target === 'hasil' ? 'latihan' : target;
    document.querySelectorAll('[data-nav]').forEach((link) => {
      link.classList.toggle('active', link.getAttribute('data-nav') === navActiveTarget);
    });

    // Tutup mobile menu setelah navigasi
    const mobileMenu = document.getElementById('mobile-menu');
    const mobileBtn = document.getElementById('mobile-menu-btn');
    if (mobileMenu && !mobileMenu.classList.contains('hidden')) {
      mobileMenu.classList.add('hidden');
      if (mobileBtn) mobileBtn.setAttribute('aria-expanded', 'false');
    }

    if (updateHash && window.location.hash !== `#${target}`) {
      history.replaceState(null, '', `#${target}`);
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function initNavigation() {
    document.querySelectorAll('[data-nav], [data-goto]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        const target = el.getAttribute('data-nav') || el.getAttribute('data-goto');
        navigateTo(target);
      });
    });

    const mobileBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    if (mobileBtn && mobileMenu) {
      mobileBtn.addEventListener('click', () => {
        const isHidden = mobileMenu.classList.toggle('hidden');
        mobileBtn.setAttribute('aria-expanded', String(!isHidden));
      });
    }

    window.addEventListener('hashchange', () => {
      const hashPage = window.location.hash.replace('#', '');
      if (hashPage) {
        navigateTo(hashPage, false);
      }
    });

    const initialHash = window.location.hash.replace('#', '');
    if (initialHash && ['beranda', 'materi', 'latihan'].includes(initialHash)) {
      navigateTo(initialHash, false);
    }
  }

  // =========================================================================
  // Hero Code Preview (Beranda)
  // =========================================================================
  function initHeroPreview() {
    const heroCodeEl = document.getElementById('hero-code-preview');
    const sampleCode = `#include <stdio.h>

int main() {
    int cuaca = 1; // 1 = Hujan
    if (cuaca == 1) {
        printf("Pakai Mobil");
    } else if (cuaca == 2) {
        printf("Bawa Payung");
    } else {
        printf("Naik Motor");
    }
    return 0;
}`;
    renderCodeBlock(heroCodeEl, sampleCode, { highlightedLines: [5, 6] });
  }

  // =========================================================================
  // Video Tutorial Player & Bab Simulasi (Halaman Materi)
  // =========================================================================
  function initVideoPlayer() {
    const video = document.getElementById('tutorial-video');
    const fallback = document.getElementById('video-fallback');
    const badge = document.getElementById('video-status-badge');
    const fallbackMsg = document.getElementById('fallback-chapter-msg');
    const chapterBtns = document.querySelectorAll('.video-chapter-btn');

    if (!video) return;

    let videoAvailable = true;

    const showFallback = () => {
      videoAvailable = false;
      if (fallback) fallback.classList.remove('hidden');
      if (badge) {
        badge.textContent = 'Mode Simulasi Bab';
        badge.className =
          'inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200';
      }
    };

    video.addEventListener('loadedmetadata', () => {
      videoAvailable = true;
      if (fallback) fallback.classList.add('hidden');
      const mins = Math.floor(video.duration / 60);
      const secs = Math.floor(video.duration % 60)
        .toString()
        .padStart(2, '0');
      if (badge && !Number.isNaN(video.duration)) {
        badge.textContent = `Video Siap (${mins}:${secs})`;
        badge.className =
          'inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200';
      }
    });

    video.addEventListener('error', showFallback);
    const sourceEl = video.querySelector('source');
    if (sourceEl) {
      sourceEl.addEventListener('error', showFallback);
    }

    chapterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const time = Number(btn.getAttribute('data-chapter-time')) || 0;
        const title = btn.getAttribute('data-chapter-title') || '';

        chapterBtns.forEach((b) => {
          b.classList.remove('bg-indigo-600', 'text-white', 'border-indigo-600');
          b.classList.add('bg-slate-100', 'text-slate-700', 'border-slate-200');
        });
        btn.classList.remove('bg-slate-100', 'text-slate-700', 'border-slate-200');
        btn.classList.add('bg-indigo-600', 'text-white', 'border-indigo-600');

        if (videoAvailable && video.readyState >= 1) {
          const safeTime = video.duration ? Math.min(time, Math.max(0, video.duration - 1)) : time;
          video.currentTime = safeTime;
          video.play().catch(() => {});
        } else if (fallbackMsg) {
          fallbackMsg.textContent = `Sedang meninjau ${title}`;
        }
      });
    });
  }

  // =========================================================================
  // Tabel Perbandingan Sintaks Interaktif (Halaman Materi)
  // =========================================================================
  function initSyntaxComparison() {
    const tabs = document.querySelectorAll('.syntax-tab');
    const rows = document.querySelectorAll('[data-syntax-row]');
    const titleEl = document.getElementById('syntax-detail-title');
    const codeEl = document.getElementById('syntax-detail-code');
    const noteEl = document.getElementById('syntax-detail-note');

    function selectSyntax(key) {
      const detail = SYNTAX_DETAILS[key];
      if (!detail) return;

      tabs.forEach((t) => {
        t.classList.toggle('active', t.getAttribute('data-syntax') === key);
      });

      rows.forEach((r) => {
        const isMatch = r.getAttribute('data-syntax-row') === key;
        r.classList.toggle('bg-indigo-50/60', isMatch);
      });

      if (titleEl) titleEl.textContent = detail.title;
      if (codeEl) codeEl.textContent = detail.code;
      if (noteEl) noteEl.textContent = detail.note;
    }

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => selectSyntax(tab.getAttribute('data-syntax')));
    });

    rows.forEach((row) => {
      row.addEventListener('click', () => selectSyntax(row.getAttribute('data-syntax-row')));
    });
  }

  // =========================================================================
  // Simulator Studi Kasus Nilai (Halaman Materi)
  // =========================================================================
  function initGradeSimulator() {
    const codeContainer = document.getElementById('simulator-code-body');
    const inputEl = document.getElementById('sim-nilai-input');
    const runBtn = document.getElementById('sim-run-btn');
    const presetBtns = document.querySelectorAll('.sim-preset-btn');
    const outputEl = document.getElementById('sim-output-text');
    const traceEl = document.getElementById('sim-trace-explain');

    if (!codeContainer || !inputEl) return;

    function runSimulation(rawVal) {
      let nilai = parseInt(rawVal, 10);
      if (Number.isNaN(nilai)) {
        nilai = 0;
      }
      if (nilai < 0) nilai = 0;
      if (nilai > 100) nilai = 100;
      inputEl.value = nilai;

      const simCode = `#include <stdio.h>

int main() {
    int nilai = ${nilai};
    if (nilai >= 90) {
        printf("Predikat: Grade A\\n");
    } else if (nilai >= 75) {
        printf("Predikat: Grade B\\n");
    } else if (nilai >= 60) {
        printf("Predikat: Grade C\\n");
    } else {
        printf("Predikat: Remedial\\n");
    }
    return 0;
}`;

      let activeLines = [];
      let outputText = '';
      let traceText = '';
      let outputColorClass = 'text-emerald-400';

      if (nilai >= 90) {
        activeLines = [5, 6];
        outputText = 'Predikat: Grade A';
        traceText = `Alur: ${nilai} >= 90 bernilai TRUE → blok if (baris 5–6) langsung dieksekusi, kondisi di bawahnya dilewati.`;
      } else if (nilai >= 75) {
        activeLines = [7, 8];
        outputText = 'Predikat: Grade B';
        traceText = `Alur: ${nilai} >= 90 (false) → ${nilai} >= 75 bernilai TRUE → blok else if (baris 7–8) dieksekusi.`;
      } else if (nilai >= 60) {
        activeLines = [9, 10];
        outputText = 'Predikat: Grade C';
        traceText = `Alur: ${nilai} >= 90 (false) → ${nilai} >= 75 (false) → ${nilai} >= 60 bernilai TRUE → blok else if (baris 9–10) dieksekusi.`;
        outputColorClass = 'text-amber-300';
      } else {
        activeLines = [11, 12];
        outputText = 'Predikat: Remedial';
        traceText = `Alur: Semua syarat (>= 90, >= 75, >= 60) bernilai FALSE → program masuk ke blok fallback else (baris 11–12).`;
        outputColorClass = 'text-rose-400';
      }

      renderCodeBlock(codeContainer, simCode, { highlightedLines: activeLines });
      if (outputEl) {
        outputEl.textContent = outputText;
        outputEl.className = `font-mono text-sm sm:text-base font-bold mb-2 ${outputColorClass}`;
      }
      if (traceEl) {
        traceEl.textContent = traceText;
      }

      presetBtns.forEach((btn) => {
        const isMatch = Number(btn.getAttribute('data-preset')) === nilai;
        btn.classList.toggle('bg-indigo-50', isMatch);
        btn.classList.toggle('border-indigo-400', isMatch);
        btn.classList.toggle('text-indigo-700', isMatch);
        btn.classList.toggle('bg-white', !isMatch);
        btn.classList.toggle('border-slate-300', !isMatch);
      });
    }

    if (runBtn) {
      runBtn.addEventListener('click', () => runSimulation(inputEl.value));
    }

    inputEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        runSimulation(inputEl.value);
      }
    });

    presetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        runSimulation(btn.getAttribute('data-preset'));
      });
    });

    runSimulation(82);
  }

  // =========================================================================
  // Mesin Kuis Drill and Practice (Halaman Latihan & Hasil)
  // =========================================================================
  function shuffleArray(items) {
    const arr = [...items];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function startLevel(levelId, shouldShuffle = false) {
    const levelData = QUESTION_BANK[levelId];
    if (!levelData) return;

    state.currentLevelId = levelId;
    state.questions = shouldShuffle ? shuffleArray(levelData.questions) : [...levelData.questions];
    state.currentIndex = 0;
    state.selectedOption = null;
    state.isSubmitted = false;
    state.score = 0;
    state.correctCount = 0;
    state.wrongCount = 0;

    document.querySelectorAll('.level-pill').forEach((pill) => {
      const isActive = pill.getAttribute('data-level') === levelId;
      pill.classList.toggle('active', isActive);
      pill.classList.toggle('text-slate-700', !isActive);
      pill.classList.toggle('bg-slate-50', !isActive);
    });

    renderCurrentQuestion();
  }

  function renderCurrentQuestion() {
    const levelData = QUESTION_BANK[state.currentLevelId];
    const total = state.questions.length;
    const question = state.questions[state.currentIndex];
    if (!levelData || !question) return;

    state.selectedOption = null;
    state.isSubmitted = false;

    const scoreDisplay = document.getElementById('quiz-score-display');
    const levelLabel = document.getElementById('quiz-level-label');
    const progressText = document.getElementById('quiz-progress-text');
    const progressBar = document.getElementById('quiz-progress-bar');
    const promptEl = document.getElementById('quiz-prompt');
    const fileNameEl = document.getElementById('quiz-code-filename');
    const codeBodyEl = document.getElementById('quiz-code-body');
    const optionsEl = document.getElementById('quiz-options');
    const feedbackEl = document.getElementById('quiz-feedback');
    const submitBtn = document.getElementById('quiz-submit-btn');
    const nextBtn = document.getElementById('quiz-next-btn');

    if (scoreDisplay) scoreDisplay.textContent = `${state.score} Poin`;
    if (levelLabel) levelLabel.textContent = levelData.title;
    if (progressText) progressText.textContent = `Soal ${state.currentIndex + 1} dari ${total}`;
    if (progressBar) {
      const pct = Math.round(((state.currentIndex + 1) / total) * 100);
      progressBar.style.width = `${pct}%`;
    }
    if (promptEl) promptEl.textContent = question.prompt;
    if (fileNameEl) fileNameEl.textContent = `${question.id.toLowerCase()}.c`;

    renderCodeBlock(codeBodyEl, question.code, {
      errorLines: question.errorLine ? [question.errorLine] : []
    });

    if (feedbackEl) feedbackEl.classList.add('hidden');
    if (submitBtn) {
      submitBtn.classList.remove('hidden');
      submitBtn.disabled = true;
    }
    if (nextBtn) {
      nextBtn.classList.add('hidden');
      nextBtn.textContent =
        state.currentIndex + 1 === total ? 'Lihat Hasil Evaluasi →' : 'Soal Berikutnya →';
    }

    const letters = ['A', 'B', 'C', 'D'];
    if (optionsEl) {
      optionsEl.innerHTML = '';
      question.options.forEach((optText, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className =
          'quiz-option w-full text-left px-4 py-3.5 rounded-xl border-2 border-slate-200 bg-white flex items-start gap-3.5 focus:outline-none focus:ring-2 focus:ring-indigo-500';
        btn.setAttribute('data-option-idx', String(idx));

        const badge = document.createElement('span');
        badge.className =
          'w-7 h-7 rounded-lg bg-slate-100 text-slate-700 font-bold text-xs flex items-center justify-center flex-shrink-0 mt-0.5';
        badge.textContent = letters[idx];

        const label = document.createElement('span');
        label.className = 'text-sm font-medium text-slate-800 leading-snug';
        label.textContent = optText;

        btn.appendChild(badge);
        btn.appendChild(label);

        btn.addEventListener('click', () => {
          if (state.isSubmitted) return;
          state.selectedOption = idx;
          optionsEl.querySelectorAll('.quiz-option').forEach((el) => {
            el.classList.toggle('selected', Number(el.getAttribute('data-option-idx')) === idx);
          });
          if (submitBtn) submitBtn.disabled = false;
        });

        optionsEl.appendChild(btn);
      });
    }
  }

  function handleSubmitAnswer() {
    if (state.isSubmitted || state.selectedOption === null) return;

    const question = state.questions[state.currentIndex];
    const isCorrect = state.selectedOption === question.correctIndex;
    state.isSubmitted = true;

    if (isCorrect) {
      state.score += POINTS_PER_QUESTION;
      state.correctCount += 1;
    } else {
      state.wrongCount += 1;
    }

    const scoreDisplay = document.getElementById('quiz-score-display');
    if (scoreDisplay) scoreDisplay.textContent = `${state.score} Poin`;

    // Kunci & warnai opsi jawaban
    const optionsEl = document.getElementById('quiz-options');
    if (optionsEl) {
      optionsEl.querySelectorAll('.quiz-option').forEach((btn) => {
        btn.disabled = true;
        const idx = Number(btn.getAttribute('data-option-idx'));
        btn.classList.remove('selected');
        if (idx === question.correctIndex) {
          btn.classList.add('correct');
        } else if (idx === state.selectedOption && !isCorrect) {
          btn.classList.add('wrong');
        }
      });
    }

    // Tampilkan Instant Feedback
    const feedbackEl = document.getElementById('quiz-feedback');
    const iconEl = document.getElementById('quiz-feedback-icon');
    const titleEl = document.getElementById('quiz-feedback-title');
    const textEl = document.getElementById('quiz-feedback-text');

    if (feedbackEl && iconEl && titleEl && textEl) {
      feedbackEl.classList.remove(
        'hidden',
        'bg-emerald-50',
        'border-emerald-300',
        'text-emerald-900',
        'bg-rose-50',
        'border-rose-300',
        'text-rose-900'
      );

      if (isCorrect) {
        feedbackEl.classList.add('bg-emerald-50', 'border-emerald-300', 'text-emerald-900');
        iconEl.className = 'w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 bg-emerald-600 text-white';
        iconEl.innerHTML = '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" /></svg>';
        titleEl.textContent = 'Jawaban Tepat! (+20 Poin)';
      } else {
        feedbackEl.classList.add('bg-rose-50', 'border-rose-300', 'text-rose-900');
        iconEl.className = 'w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 bg-rose-600 text-white';
        iconEl.innerHTML = '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M6 18L18 6M6 6l12 12" /></svg>';
        titleEl.textContent = 'Kurang Tepat — Perhatikan Penjelasannya';
      }
      textEl.textContent = question.explanation;
    }

    const submitBtn = document.getElementById('quiz-submit-btn');
    const nextBtn = document.getElementById('quiz-next-btn');
    if (submitBtn) submitBtn.classList.add('hidden');
    if (nextBtn) nextBtn.classList.remove('hidden');
  }

  function showResultsPage() {
    const levelData = QUESTION_BANK[state.currentLevelId];
    const finalScore = state.score;

    const numEl = document.getElementById('result-level-num');
    const nameEl = document.getElementById('result-level-name');
    const scoreEl = document.getElementById('result-score-value');
    const correctEl = document.getElementById('result-correct-count');
    const wrongEl = document.getElementById('result-wrong-count');
    const recBoxEl = document.getElementById('result-recommendation-box');
    const recTitleEl = document.getElementById('result-recommendation-title');
    const recTextEl = document.getElementById('result-recommendation-text');
    const nextLevelBtn = document.getElementById('result-next-level-btn');

    if (numEl) numEl.textContent = String(levelData.number);
    if (nameEl) nameEl.textContent = levelData.shortTitle;
    if (scoreEl) scoreEl.textContent = String(finalScore);
    if (correctEl) correctEl.textContent = String(state.correctCount);
    if (wrongEl) wrongEl.textContent = String(state.wrongCount);

    let recTitle = '';
    let recText = '';
    let boxClasses = 'p-5 rounded-2xl border text-left ';

    if (finalScore >= 80) {
      boxClasses += 'bg-emerald-50 border-emerald-200';
      recTitle = 'Luar Biasa! Penguasaan Logika Sangat Baik';
      recText =
        'Kamu sudah memahami alur eksekusi percabangan Bahasa C pada level ini dengan sangat baik. Lanjutkan ke level berikutnya untuk tantangan yang lebih mendalam!';
    } else if (finalScore >= 60) {
      boxClasses += 'bg-amber-50 border-amber-200';
      recTitle = 'Cukup Baik, Tingkatkan Ketelitian Tracing';
      recText =
        'Pemahaman dasarmu sudah terbentuk, namun masih ada beberapa jebakan operator (= vs ==) atau urutan kondisi yang perlu dicermati. Coba ulangi level ini untuk meraih skor sempurna.';
    } else {
      boxClasses += 'bg-rose-50 border-rose-200';
      recTitle = 'Perlu Meninjau Materi Kembali';
      recText =
        'Jangan khawatir! Tinjau kembali video tutorial dan simulator nilai di halaman Materi & Video agar konsep kondisi true/false pada if, else if, dan else semakin mantap.';
    }

    if (recBoxEl) recBoxEl.className = boxClasses;
    if (recTitleEl) recTitleEl.textContent = recTitle;
    if (recTextEl) recTextEl.textContent = recText;

    const currentPos = LEVEL_ORDER.indexOf(state.currentLevelId);
    if (nextLevelBtn) {
      if (currentPos < LEVEL_ORDER.length - 1) {
        nextLevelBtn.textContent = 'Lanjut ke Level Berikutnya →';
        nextLevelBtn.setAttribute('data-next-level', LEVEL_ORDER[currentPos + 1]);
      } else {
        nextLevelBtn.textContent = 'Kembali ke Level 1 →';
        nextLevelBtn.setAttribute('data-next-level', 'level1');
      }
    }

    navigateTo('hasil');
  }

  function initQuizEngine() {
    document.querySelectorAll('.level-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        const levelId = pill.getAttribute('data-level');
        startLevel(levelId, false);
      });
    });

    const submitBtn = document.getElementById('quiz-submit-btn');
    const nextBtn = document.getElementById('quiz-next-btn');

    if (submitBtn) {
      submitBtn.addEventListener('click', handleSubmitAnswer);
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        if (state.currentIndex + 1 < state.questions.length) {
          state.currentIndex += 1;
          renderCurrentQuestion();
        } else {
          showResultsPage();
        }
      });
    }

    // Tombol Aksi di Halaman Hasil Evaluasi
    const retryBtn = document.getElementById('result-retry-btn');
    const reviewBtn = document.getElementById('result-review-btn');
    const nextLevelBtn = document.getElementById('result-next-level-btn');

    if (retryBtn) {
      retryBtn.addEventListener('click', () => {
        startLevel(state.currentLevelId, true);
        navigateTo('latihan');
      });
    }

    if (reviewBtn) {
      reviewBtn.addEventListener('click', () => {
        navigateTo('materi');
      });
    }

    if (nextLevelBtn) {
      nextLevelBtn.addEventListener('click', () => {
        const targetLevel = nextLevelBtn.getAttribute('data-next-level') || 'level1';
        startLevel(targetLevel, false);
        navigateTo('latihan');
      });
    }

    startLevel('level1', false);
  }

  // =========================================================================
  // Live Coding Drill — Mode Switcher, Editor C & Evaluator Test Case
  // =========================================================================
  function updateDrillScoreDisplay() {
    const labelEl = document.getElementById('drill-score-label');
    const scoreEl = document.getElementById('quiz-score-display');
    if (!labelEl || !scoreEl) return;

    if (state.drillMode === 'coding') {
      const maxCodingScore = (typeof CODING_CHALLENGES !== 'undefined' ? CODING_CHALLENGES.length : 5) * POINTS_PER_QUESTION;
      labelEl.textContent = 'Skor Live Coding:';
      scoreEl.textContent = `${state.codingScore} / ${maxCodingScore} Poin`;
    } else {
      labelEl.textContent = 'Skor Berjalan:';
      scoreEl.textContent = `${state.score} Poin`;
    }
  }

  function initDrillModeSwitcher() {
    const modeBtns = document.querySelectorAll('[data-drill-mode]');
    const quizPanel = document.getElementById('drill-quiz-panel');
    const codingPanel = document.getElementById('drill-coding-panel');
    if (!modeBtns.length || !quizPanel || !codingPanel) return;

    function setMode(mode) {
      state.drillMode = mode === 'coding' ? 'coding' : 'quiz';
      modeBtns.forEach((btn) => {
        const isActive = btn.getAttribute('data-drill-mode') === state.drillMode;
        btn.classList.toggle('active', isActive);
        btn.classList.toggle('text-slate-700', !isActive);
      });

      quizPanel.classList.toggle('hidden', state.drillMode !== 'quiz');
      codingPanel.classList.toggle('hidden', state.drillMode !== 'coding');
      updateDrillScoreDisplay();
    }

    modeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        setMode(btn.getAttribute('data-drill-mode'));
      });
    });
  }

  function initLiveCodingDrill() {
    if (typeof CODING_CHALLENGES === 'undefined' || !CODING_CHALLENGES.length) return;

    const pillsContainer = document.getElementById('coding-challenge-pills');
    const progressTextEl = document.getElementById('coding-progress-text');
    const progressBarEl = document.getElementById('coding-progress-bar');
    const numBadgeEl = document.getElementById('coding-num-badge');
    const diffBadgeEl = document.getElementById('coding-diff-badge');
    const solvedBadgeEl = document.getElementById('coding-solved-badge');
    const titleEl = document.getElementById('coding-title');
    const storyEl = document.getElementById('coding-story');
    const inputSpecEl = document.getElementById('coding-input-spec');
    const outputSpecEl = document.getElementById('coding-output-spec');
    const hintToggleBtn = document.getElementById('coding-hint-toggle');
    const hintChevronEl = document.getElementById('coding-hint-chevron');
    const hintBodyEl = document.getElementById('coding-hint-body');
    const prevBtn = document.getElementById('coding-prev-btn');
    const nextBtn = document.getElementById('coding-next-btn');

    const editorEl = document.getElementById('coding-editor');
    const gutterEl = document.getElementById('coding-gutter');
    const cursorInfoEl = document.getElementById('coding-cursor-info');
    const resetBtn = document.getElementById('coding-reset-btn');
    const runBtn = document.getElementById('coding-run-btn');
    const submitBtn = document.getElementById('coding-submit-btn');
    const consoleStatusEl = document.getElementById('coding-console-status');
    const consoleBodyEl = document.getElementById('coding-console-body');

    if (!editorEl || !gutterEl || !consoleBodyEl) return;

    function updateGutterAndCursor() {
      const value = editorEl.value;
      const lineCount = Math.max(1, value.split('\n').length);
      let html = '';
      for (let i = 1; i <= lineCount; i += 1) {
        html += `<span class="editor-gutter-line">${i}</span>`;
      }
      gutterEl.innerHTML = html;
      gutterEl.scrollTop = editorEl.scrollTop;

      if (cursorInfoEl) {
        const beforeCursor = value.slice(0, editorEl.selectionStart);
        const lines = beforeCursor.split('\n');
        const curLine = lines.length;
        const curCol = lines[lines.length - 1].length + 1;
        cursorInfoEl.textContent = `Baris ${curLine}, Kolom ${curCol}`;
      }
    }

    function setConsoleIdle() {
      if (consoleStatusEl) {
        consoleStatusEl.textContent = 'Siap Dijalankan';
        consoleStatusEl.className = 'text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-700 text-slate-300';
      }
      consoleBodyEl.innerHTML =
        '<p class="text-slate-400">Tekan <strong class="text-indigo-300">Jalankan Kode (Run)</strong> untuk melihat output <code class="text-teal-300">printf</code>, atau <strong class="text-teal-300">Periksa Jawaban (Submit)</strong> untuk menguji seluruh test case.</p>';
    }

    function renderChallengePillsAndProgress() {
      const total = CODING_CHALLENGES.length;
      const solvedCount = Object.keys(state.codingSolved).length;

      if (progressTextEl) progressTextEl.textContent = `Selesai: ${solvedCount} / ${total}`;
      if (progressBarEl) progressBarEl.style.width = `${Math.round((solvedCount / total) * 100)}%`;

      if (!pillsContainer) return;
      pillsContainer.innerHTML = '';
      CODING_CHALLENGES.forEach((ch, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        const isActive = idx === state.codingIndex;
        const isSolved = Boolean(state.codingSolved[ch.id]);
        btn.className = `challenge-pill px-3 py-1.5 rounded-lg text-xs font-bold border border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-400${isActive ? ' active' : ''}${isSolved ? ' solved' : ''}`;
        btn.textContent = isSolved ? `✓ #${ch.number}` : `Tantangan ${ch.number}`;
        btn.addEventListener('click', () => loadChallenge(idx));
        pillsContainer.appendChild(btn);
      });
    }

    function loadChallenge(index) {
      if (index < 0 || index >= CODING_CHALLENGES.length) return;
      state.codingIndex = index;
      const ch = CODING_CHALLENGES[index];

      if (numBadgeEl) numBadgeEl.textContent = `Tantangan ${ch.number} dari ${CODING_CHALLENGES.length}`;
      if (diffBadgeEl) diffBadgeEl.textContent = ch.difficulty;
      if (solvedBadgeEl) solvedBadgeEl.classList.toggle('hidden', !state.codingSolved[ch.id]);
      if (titleEl) titleEl.textContent = ch.title;
      if (storyEl) storyEl.textContent = ch.story;
      if (inputSpecEl) inputSpecEl.textContent = ch.inputSpec;
      if (outputSpecEl) outputSpecEl.textContent = ch.outputSpec;

      if (hintBodyEl) {
        hintBodyEl.textContent = ch.hint;
        hintBodyEl.classList.add('hidden');
      }
      if (hintToggleBtn) hintToggleBtn.setAttribute('aria-expanded', 'false');
      if (hintChevronEl) hintChevronEl.textContent = 'Buka';

      if (prevBtn) prevBtn.disabled = index === 0;
      if (nextBtn) nextBtn.disabled = index === CODING_CHALLENGES.length - 1;

      editorEl.value = state.codingDrafts[ch.id] !== undefined ? state.codingDrafts[ch.id] : ch.starterCode;
      updateGutterAndCursor();
      setConsoleIdle();
      renderChallengePillsAndProgress();
    }

    // Simpan draft saat mengetik + update line numbers
    editorEl.addEventListener('input', () => {
      const ch = CODING_CHALLENGES[state.codingIndex];
      state.codingDrafts[ch.id] = editorEl.value;
      updateGutterAndCursor();
    });

    editorEl.addEventListener('scroll', () => {
      gutterEl.scrollTop = editorEl.scrollTop;
    });

    editorEl.addEventListener('click', updateGutterAndCursor);
    editorEl.addEventListener('keyup', updateGutterAndCursor);

    // Shortcut Editor: Tab = 4 spasi, Auto-close {} () "", Enter indentasi
    editorEl.addEventListener('keydown', (e) => {
      const start = editorEl.selectionStart;
      const end = editorEl.selectionEnd;
      const val = editorEl.value;
      const pairs = { '{': '}', '(': ')', '"': '"' };
      const closers = ['}', ')', '"'];

      if (e.key === 'Tab') {
        e.preventDefault();
        const indent = '    ';
        editorEl.value = val.slice(0, start) + indent + val.slice(end);
        editorEl.selectionStart = editorEl.selectionEnd = start + indent.length;
        editorEl.dispatchEvent(new Event('input'));
        return;
      }

      if (e.key === 'Backspace' && start === end && start > 0) {
        const prevChar = val[start - 1];
        const nextChar = val[start];
        if (pairs[prevChar] && pairs[prevChar] === nextChar) {
          e.preventDefault();
          editorEl.value = val.slice(0, start - 1) + val.slice(start + 1);
          editorEl.selectionStart = editorEl.selectionEnd = start - 1;
          editorEl.dispatchEvent(new Event('input'));
          return;
        }
      }

      if (e.key === 'Enter' && start === end) {
        const lineStart = val.lastIndexOf('\n', start - 1) + 1;
        const currentLine = val.slice(lineStart, start);
        const leadingMatch = currentLine.match(/^\s*/);
        const baseIndent = leadingMatch ? leadingMatch[0] : '';

        if (val[start - 1] === '{' && val[start] === '}') {
          e.preventDefault();
          const innerIndent = baseIndent + '    ';
          const insertText = `\n${innerIndent}\n${baseIndent}`;
          editorEl.value = val.slice(0, start) + insertText + val.slice(end);
          editorEl.selectionStart = editorEl.selectionEnd = start + 1 + innerIndent.length;
          editorEl.dispatchEvent(new Event('input'));
          return;
        }

        if (val[start - 1] === '{') {
          e.preventDefault();
          const insertText = `\n${baseIndent}    `;
          editorEl.value = val.slice(0, start) + insertText + val.slice(end);
          editorEl.selectionStart = editorEl.selectionEnd = start + insertText.length;
          editorEl.dispatchEvent(new Event('input'));
          return;
        }
      }

      // Skip closer jika mengetik karakter penutup yang sama tepat di depan kursor
      if (closers.includes(e.key) && start === end && val[start] === e.key) {
        e.preventDefault();
        editorEl.selectionStart = editorEl.selectionEnd = start + 1;
        updateGutterAndCursor();
        return;
      }

      // Auto-close { }, ( ), " "
      if (Object.prototype.hasOwnProperty.call(pairs, e.key) && start === end) {
        const nextChar = val[start] || '';
        const allowQuoteClose = e.key !== '"' || nextChar === '' || /[\s);,}]/.test(nextChar);
        if (allowQuoteClose) {
          e.preventDefault();
          const pairText = e.key + pairs[e.key];
          editorEl.value = val.slice(0, start) + pairText + val.slice(end);
          editorEl.selectionStart = editorEl.selectionEnd = start + 1;
          editorEl.dispatchEvent(new Event('input'));
        }
      }
    });

    // Toggle Hint
    if (hintToggleBtn && hintBodyEl) {
      hintToggleBtn.addEventListener('click', () => {
        const isHidden = hintBodyEl.classList.toggle('hidden');
        hintToggleBtn.setAttribute('aria-expanded', String(!isHidden));
        if (hintChevronEl) hintChevronEl.textContent = isHidden ? 'Buka' : 'Tutup';
      });
    }

    // Navigasi Tantangan
    if (prevBtn) prevBtn.addEventListener('click', () => loadChallenge(state.codingIndex - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => loadChallenge(state.codingIndex + 1));

    // Reset Kode
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        const ch = CODING_CHALLENGES[state.codingIndex];
        state.codingDrafts[ch.id] = ch.starterCode;
        editorEl.value = ch.starterCode;
        updateGutterAndCursor();
        setConsoleIdle();
      });
    }

    // Jalankan Kode (Run)
    if (runBtn) {
      runBtn.addEventListener('click', () => {
        const res = CInterpreter.execute(editorEl.value);
        if (!res.ok) {
          if (consoleStatusEl) {
            consoleStatusEl.textContent = 'Error Sintaks / Logika';
            consoleStatusEl.className = 'text-xs font-semibold px-2.5 py-0.5 rounded-full bg-rose-900/80 text-rose-200 border border-rose-700';
          }
          consoleBodyEl.innerHTML = `<div class="p-3 rounded-xl bg-rose-950/70 border border-rose-800 text-rose-200 text-xs sm:text-sm">${escapeHtml(res.errors[0])}</div>`;
          return;
        }

        if (consoleStatusEl) {
          consoleStatusEl.textContent = 'Berhasil Dijalankan';
          consoleStatusEl.className = 'text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-900/80 text-indigo-200 border border-indigo-700';
        }
        const outText = res.output.trim() ? res.output : '(Tidak ada output yang dicetak oleh printf)';
        const outClass = res.output.trim() ? 'text-emerald-400 font-semibold' : 'text-amber-300 italic';
        consoleBodyEl.innerHTML = `
          <div class="text-xs text-slate-400 mb-1">Output Eksekusi:</div>
          <pre class="whitespace-pre-wrap ${outClass}">${escapeHtml(outText)}</pre>
        `;
      });
    }

    // Periksa Jawaban (Submit & Multi Test Case)
    if (submitBtn) {
      submitBtn.addEventListener('click', () => {
        const ch = CODING_CHALLENGES[state.codingIndex];
        const baseCheck = CInterpreter.execute(editorEl.value);

        if (!baseCheck.ok) {
          if (consoleStatusEl) {
            consoleStatusEl.textContent = 'Gagal — Perbaiki Sintaks';
            consoleStatusEl.className = 'text-xs font-semibold px-2.5 py-0.5 rounded-full bg-rose-900/80 text-rose-200 border border-rose-700';
          }
          consoleBodyEl.innerHTML = `<div class="p-3.5 rounded-xl bg-rose-950/70 border border-rose-800 text-rose-200 text-xs sm:text-sm">${escapeHtml(baseCheck.errors[0])}</div>`;
          return;
        }

        if (!baseCheck.hasBranching) {
          if (consoleStatusEl) {
            consoleStatusEl.textContent = 'Gagal — Belum Ada if';
            consoleStatusEl.className = 'text-xs font-semibold px-2.5 py-0.5 rounded-full bg-rose-900/80 text-rose-200 border border-rose-700';
          }
          consoleBodyEl.innerHTML =
            '<div class="p-3.5 rounded-xl bg-rose-950/70 border border-rose-800 text-rose-200 text-xs sm:text-sm">Kode Anda belum menggunakan struktur percabangan <code>if</code> / <code>else if</code> / <code>else</code>. Jangan hanya menulis <code>printf</code> secara langsung!</div>';
          return;
        }

        const results = ch.testCases.map((tc) => {
          const runRes = CInterpreter.execute(editorEl.value, tc.inputs);
          const actual = runRes.ok ? runRes.output.trim() : `Error: ${runRes.errors[0]}`;
          const passed = runRes.ok && actual === tc.expected;
          return { tc, passed, actual };
        });

        const allPassed = results.every((r) => r.passed);
        const passedCount = results.filter((r) => r.passed).length;

        if (allPassed) {
          if (!state.codingSolved[ch.id]) {
            state.codingSolved[ch.id] = true;
            state.codingScore += POINTS_PER_QUESTION;
          }
          updateDrillScoreDisplay();
          renderChallengePillsAndProgress();
          if (solvedBadgeEl) solvedBadgeEl.classList.remove('hidden');

          if (consoleStatusEl) {
            consoleStatusEl.textContent = `Lulus (${passedCount}/${results.length} Test Case)`;
            consoleStatusEl.className = 'text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-900/80 text-emerald-200 border border-emerald-700';
          }

          const listHtml = results
            .map(
              (r) =>
                `<li class="flex items-center justify-between gap-2 text-xs py-1 border-b border-emerald-900/60 last:border-0"><span>&#10003; ${escapeHtml(r.tc.label)}</span><span class="text-emerald-300 font-semibold">${escapeHtml(r.actual)}</span></li>`
            )
            .join('');

          consoleBodyEl.innerHTML = `
            <div class="p-3.5 rounded-xl bg-emerald-950/70 border border-emerald-700 text-emerald-100 space-y-2 feedback-enter">
              <div class="font-bold text-emerald-300 text-sm">Luar Biasa! Seluruh ${results.length} Test Case Lolos (+20 Poin)</div>
              <ul class="space-y-0.5">${listHtml}</ul>
            </div>
          `;
        } else {
          if (consoleStatusEl) {
            consoleStatusEl.textContent = `Gagal (${passedCount}/${results.length} Lolos)`;
            consoleStatusEl.className = 'text-xs font-semibold px-2.5 py-0.5 rounded-full bg-rose-900/80 text-rose-200 border border-rose-700';
          }

          const listHtml = results
            .map((r) => {
              if (r.passed) {
                return `<li class="text-xs text-emerald-300 py-1">&#10003; ${escapeHtml(r.tc.label)} &rarr; Benar (<code>${escapeHtml(r.actual)}</code>)</li>`;
              }
              return `<li class="text-xs text-rose-200 py-1.5 bg-rose-900/40 px-2.5 rounded-lg border border-rose-800/80">
                <div class="font-bold">&#10007; ${escapeHtml(r.tc.label)}</div>
                <div class="mt-0.5 text-rose-300">Seharusnya: <code class="text-emerald-300">${escapeHtml(r.tc.expected)}</code> | Output Anda: <code class="text-amber-300">${escapeHtml(r.actual || '(kosong)')}</code></div>
              </li>`;
            })
            .join('');

          consoleBodyEl.innerHTML = `
            <div class="p-3.5 rounded-xl bg-rose-950/70 border border-rose-800 text-rose-100 space-y-2 feedback-enter">
              <div class="font-bold text-rose-300 text-sm">Belum Lolos — Periksa kembali kondisi if / else if / else Anda:</div>
              <ul class="space-y-1.5">${listHtml}</ul>
            </div>
          `;
        }
      });
    }

    loadChallenge(0);
  }

  // =========================================================================
  // Inisialisasi Aplikasi Saat DOM Siap
  // =========================================================================
  document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initHeroPreview();
    initVideoPlayer();
    initSyntaxComparison();
    initGradeSimulator();
    initQuizEngine();
    initDrillModeSwitcher();
    initLiveCodingDrill();
  });
})();
