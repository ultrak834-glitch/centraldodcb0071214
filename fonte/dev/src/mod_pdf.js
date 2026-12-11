  // 10/12/2026 (v218, pedido dele: PDF do Estratégia direto na Central, sem copiar e colar). Leitor de PDF sem biblioteca e sem IA:
  // acha os objetos do arquivo, abre os fluxos (Flate, LZW, ASCII; PDF protegido sem senha de abertura: RC4 e AES 128/256),
  // lê as fontes (ToUnicode, WinAnsi, Differences) e roda o conteúdo de cada página (Tj/TJ com as posições) para montar as linhas.
  // Texto girado (marca d'água em diagonal) fica de fora; cabeçalho e rodapé que se repetem em metade das páginas também.
  class PdfNome { constructor(v){ this.v = v; } }
  class PdfStr { constructor(v){ this.v = v; } }
  class PdfRef { constructor(n, g){ this.n = n; this.g = g; } }
  class PdfOp { constructor(v){ this.v = v; } }
  const PDF_DL = new Uint8Array(256);
  [0, 9, 10, 12, 13, 32].forEach(c => PDF_DL[c] = 1); "()<>[]{}/%".split("").forEach(c => PDF_DL[c.charCodeAt(0)] = 2);
  const PDF_RREF = /\s+(\d+)\s+R(?=[\s\/\[\]<>()%]|$)/y;
  const pdfBin = u8 => { let s = ""; for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode.apply(null, u8.subarray(i, i + 32768)); return s; };
  const pdfCat = ps => { let n = 0; ps.forEach(p => n += p.length); const o = new Uint8Array(n); n = 0; ps.forEach(p => { o.set(p, n); n += p.length; }); return o; };
  const pdfDic = v => !!v && typeof v === "object" && v.constructor === Object;
  const pdfMul = (m, n) => [m[0] * n[0] + m[1] * n[2], m[0] * n[1] + m[1] * n[3], m[2] * n[0] + m[3] * n[2], m[2] * n[1] + m[3] * n[3], m[4] * n[0] + m[5] * n[2] + n[4], m[4] * n[1] + m[5] * n[3] + n[5]];
  function pdfLexer(S){
    const L = {i:0, refs:false};
    L.ws = () => { const n = S.length; let i = L.i; while (i < n){ const c = S.charCodeAt(i); if (PDF_DL[c] === 1){ i++; continue; } if (c === 37){ while (i < n && S.charCodeAt(i) !== 10 && S.charCodeAt(i) !== 13) i++; continue; } break; } L.i = i; };
    L.val = () => {
      L.ws(); const i = L.i; if (i >= S.length) return undefined;
      const c = S[i];
      if (c === "/"){ let j = i + 1; while (j < S.length && !PDF_DL[S.charCodeAt(j)]) j++; L.i = j; return new PdfNome(S.slice(i + 1, j).replace(/#([0-9a-fA-F]{2})/g, (_, h) => String.fromCharCode(parseInt(h, 16)))); }
      if (c === "<"){
        if (S[i + 1] === "<"){
          L.i = i + 2; const d = {};
          for (;;){ L.ws(); if (L.i >= S.length) return d; if (S[L.i] === ">" && S[L.i + 1] === ">"){ L.i += 2; return d; } const k = L.val(); if (k === undefined) return d; if (k instanceof PdfNome) d[k.v] = L.val(); }
        }
        let j = S.indexOf(">", i); if (j < 0) j = S.length;
        let h = S.slice(i + 1, j).replace(/[^0-9a-fA-F]/g, ""); if (h.length % 2) h += "0";
        let s = ""; for (let k = 0; k < h.length; k += 2) s += String.fromCharCode(parseInt(h.substr(k, 2), 16));
        L.i = j + 1; return new PdfStr(s);
      }
      if (c === "["){ L.i = i + 1; const a = []; for (;;){ L.ws(); if (L.i >= S.length) return a; if (S[L.i] === "]"){ L.i++; return a; } const v = L.val(); if (v === undefined) return a; a.push(v); } }
      if (c === "("){
        let j = i + 1, dep = 1, s = "";
        while (j < S.length){
          const ch = S[j];
          if (ch === "\\"){
            const nx = S[j + 1];
            if (nx >= "0" && nx <= "7"){ let k = j + 1, o = ""; while (k < j + 4 && S[k] >= "0" && S[k] <= "7"){ o += S[k]; k++; } s += String.fromCharCode(parseInt(o, 8) & 255); j = k; continue; }
            if (nx === "\r"){ j += S[j + 2] === "\n" ? 3 : 2; continue; }
            if (nx === "\n"){ j += 2; continue; }
            s += {n:"\n", r:"\r", t:"\t", b:"\b", f:"\f"}[nx] || nx || ""; j += 2; continue;
          }
          if (ch === "(") dep++; else if (ch === ")" && !--dep){ j++; break; }
          s += ch; j++;
        }
        L.i = j; return new PdfStr(s);
      }
      if (PDF_DL[S.charCodeAt(i)] === 2){ L.i = i + 1; return new PdfOp(c); }
      let j = i; while (j < S.length && !PDF_DL[S.charCodeAt(j)]) j++;
      const w = S.slice(i, j); L.i = j;
      if (/^[+-]?(\d+\.?\d*|\.\d+)$/.test(w)){
        if (L.refs && /^\d+$/.test(w)){ PDF_RREF.lastIndex = j; const m = PDF_RREF.exec(S); if (m){ L.i = m.index + m[0].length; return new PdfRef(+w, +m[1]); } }
        return parseFloat(w);
      }
      if (w === "true") return true; if (w === "false") return false; if (w === "null") return null;
      return new PdfOp(w);
    };
    return L;
  }

  // ---------- fluxos ----------
  async function pdfInflate(b){
    try { return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream("deflate"))).arrayBuffer()); } catch(_){}
    for (const [fmt, ini] of [["deflate", 0], ["deflate-raw", 2]]){   // fluxo com defeito ou lixo no fim: lê aos pedaços e fica com o que saiu
      const ds = new DecompressionStream(fmt), w = ds.writable.getWriter(), r = ds.readable.getReader(), out = [];
      const lendo = (async () => { try { for (;;){ const x = await r.read(); if (x.done) break; out.push(x.value); } } catch(_){} })();
      try { for (let p = ini; p < b.length; p += 512) await w.write(b.subarray(p, p + 512)); await w.close(); } catch(_){}
      await lendo;
      if (out.length) return pdfCat(out);
    }
    return new Uint8Array(0);
  }
  function pdfPred(b, p){
    const pr = (pdfDic(p) && p.Predictor) | 0; if (pr < 10) return b;
    const cor = p.Colors || 1, bpc = p.BitsPerComponent || 8, bpp = Math.max(1, Math.ceil(cor * bpc / 8)), rl = Math.ceil((p.Columns || 1) * cor * bpc / 8);
    const rows = Math.floor(b.length / (rl + 1)), out = new Uint8Array(rows * rl); let prev = new Uint8Array(rl);
    for (let r = 0; r < rows; r++){
      const t = b[r * (rl + 1)], src = b.subarray(r * (rl + 1) + 1), cur = out.subarray(r * rl, (r + 1) * rl);
      for (let i = 0; i < rl; i++){
        const a = i >= bpp ? cur[i - bpp] : 0, up = prev[i], c = i >= bpp ? prev[i - bpp] : 0;
        let v = src[i];
        if (t === 1) v += a; else if (t === 2) v += up; else if (t === 3) v += (a + up) >> 1;
        else if (t === 4){ const q = a + up - c, pa = Math.abs(q - a), pb = Math.abs(q - up), pc = Math.abs(q - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? up : c; }
        cur[i] = v & 255;
      }
      prev = cur;
    }
    return out;
  }
  function pdfLzw(b, early){
    const out = []; let dict, nbits, prev, buf = 0, nb = 0;
    const zera = () => { dict = []; for (let i = 0; i < 256; i++) dict.push([i]); dict.push(null, null); nbits = 9; prev = null; };
    zera();
    for (let i = 0; i < b.length; i++){
      buf = (buf << 8) | b[i]; nb += 8;
      while (nb >= nbits){
        const code = (buf >> (nb - nbits)) & ((1 << nbits) - 1); nb -= nbits; buf &= (1 << nb) - 1;
        if (code === 256){ zera(); continue; } if (code === 257) return Uint8Array.from(out);
        const e = dict[code] || (prev && code === dict.length ? prev.concat([prev[0]]) : null);
        if (!e) return Uint8Array.from(out);
        for (const x of e) out.push(x);
        if (prev && dict.length < 4096) dict.push(prev.concat([e[0]]));
        prev = e;
        const lim = dict.length + (early ? 1 : 0); nbits = lim >= 2048 ? 12 : lim >= 1024 ? 11 : lim >= 512 ? 10 : 9;
      }
    }
    return Uint8Array.from(out);
  }
  function pdfAhx(b){ let h = pdfBin(b).replace(/>[\s\S]*$/, "").replace(/[^0-9a-fA-F]/g, ""); if (h.length % 2) h += "0"; const o = new Uint8Array(h.length / 2); for (let i = 0; i < o.length; i++) o[i] = parseInt(h.substr(2 * i, 2), 16); return o; }
  function pdfA85(b){
    const s = pdfBin(b).replace(/^\s*<~/, "").replace(/~>[\s\S]*$/, "").replace(/\s/g, ""), o = []; let g = [];
    const sai = (g, n) => { let v = 0; for (const x of g) v = v * 85 + x; [(v / 16777216) & 255, (v >> 16) & 255, (v >> 8) & 255, v & 255].slice(0, n).forEach(x => o.push(x)); };
    for (const ch of s){ if (ch === "z" && !g.length){ o.push(0, 0, 0, 0); continue; } g.push(ch.charCodeAt(0) - 33); if (g.length === 5){ sai(g, 4); g = []; } }
    if (g.length > 1){ const n = g.length; while (g.length < 5) g.push(84); sai(g, n - 1); }
    return Uint8Array.from(o);
  }

  // ---------- PDF protegido (senha de abertura vazia; a de permissões não importa para ler) ----------
  const PDF_PAD = Uint8Array.from([0x28,0xBF,0x4E,0x5E,0x4E,0x75,0x8A,0x41,0x64,0x00,0x4E,0x56,0xFF,0xFA,0x01,0x08,0x2E,0x2E,0x00,0xB6,0xD0,0x68,0x3E,0x80,0x2F,0x0C,0xA9,0xFE,0x64,0x53,0x69,0x7A]);
  const PDF_MK = Array.from({length:64}, (_, i) => Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296) >>> 0), PDF_MS = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21];
  function pdfMd5(m){
    const len = m.length, nb = (((len + 8) >>> 6) + 1) * 16, w = new Uint32Array(nb);
    for (let i = 0; i < len; i++) w[i >> 2] |= m[i] << ((i % 4) * 8);
    w[len >> 2] |= 0x80 << ((len % 4) * 8); w[nb - 2] = (len * 8) >>> 0; w[nb - 1] = Math.floor(len / 536870912);
    let a0 = 0x67452301, b0 = 0xefcdab89 | 0, c0 = 0x98badcfe | 0, d0 = 0x10325476;
    for (let j = 0; j < nb; j += 16){
      let A = a0, B = b0, C = c0, D = d0;
      for (let i = 0; i < 64; i++){
        let F, g;
        if (i < 16){ F = (B & C) | (~B & D); g = i; } else if (i < 32){ F = (D & B) | (~D & C); g = (5 * i + 1) % 16; }
        else if (i < 48){ F = B ^ C ^ D; g = (3 * i + 5) % 16; } else { F = C ^ (B | ~D); g = (7 * i) % 16; }
        const t = D, s = PDF_MS[(i >> 4) * 4 + (i % 4)], x = (A + F + PDF_MK[i] + w[j + g]) | 0;
        D = C; C = B; B = (B + ((x << s) | (x >>> (32 - s)))) | 0; A = t;
      }
      a0 = (a0 + A) | 0; b0 = (b0 + B) | 0; c0 = (c0 + C) | 0; d0 = (d0 + D) | 0;
    }
    const o = new Uint8Array(16); [a0, b0, c0, d0].forEach((v, k) => { for (let i = 0; i < 4; i++) o[k * 4 + i] = (v >>> (8 * i)) & 255; });
    return o;
  }
  function pdfRc4(key, d){
    const s = new Uint8Array(256); for (let i = 0; i < 256; i++) s[i] = i;
    for (let i = 0, j = 0; i < 256; i++){ j = (j + s[i] + key[i % key.length]) & 255; const t = s[i]; s[i] = s[j]; s[j] = t; }
    const o = new Uint8Array(d.length);
    for (let k = 0, i = 0, j = 0; k < d.length; k++){ i = (i + 1) & 255; j = (j + s[i]) & 255; const t = s[i]; s[i] = s[j]; s[j] = t; o[k] = d[k] ^ s[(s[i] + s[j]) & 255]; }
    return o;
  }
  const pdfSha = async (alg, d) => new Uint8Array(await crypto.subtle.digest(alg, d));
  async function pdfAesDec(key, d){   // IV nos 16 primeiros bytes, padding PKCS#5
    if (d.length < 32 || d.length % 16) return new Uint8Array(0);
    try { const k = await crypto.subtle.importKey("raw", key, "AES-CBC", false, ["decrypt"]); return new Uint8Array(await crypto.subtle.decrypt({name:"AES-CBC", iv:d.subarray(0, 16)}, k, d.subarray(16))); }
    catch(_){ return new Uint8Array(0); }
  }
  async function pdfAesRaw(key, iv, d, cifrar){   // AES-CBC sem padding (chaves do AES-256)
    const k = await crypto.subtle.importKey("raw", key, "AES-CBC", false, ["encrypt", "decrypt"]);
    if (cifrar) return new Uint8Array(await crypto.subtle.encrypt({name:"AES-CBC", iv}, k, d)).subarray(0, d.length);
    const extra = new Uint8Array(await crypto.subtle.encrypt({name:"AES-CBC", iv:d.subarray(d.length - 16)}, k, new Uint8Array(16).fill(16))).subarray(0, 16);
    return new Uint8Array(await crypto.subtle.decrypt({name:"AES-CBC", iv}, k, pdfCat([d, extra])));
  }
  async function pdfHash6(salt, ud){   // algoritmo 2.B (R6), senha vazia
    let K = await pdfSha("SHA-256", pdfCat([salt, ud])), E = null, i = 0;
    while (i < 64 || E[E.length - 1] > i - 32){
      const blk = pdfCat([K, ud]), K1 = new Uint8Array(blk.length * 64); for (let r = 0; r < 64; r++) K1.set(blk, r * blk.length);
      E = await pdfAesRaw(K.subarray(0, 16), K.subarray(16, 32), K1, true);
      let s = 0; for (let j = 0; j < 16; j++) s += E[j];
      K = await pdfSha(["SHA-256", "SHA-384", "SHA-512"][s % 3], E); i++;
    }
    return K.subarray(0, 32);
  }
  async function pdfChave(E, ID){
    const bs = x => Uint8Array.from((x && x.v) || "", c => c.charCodeAt(0)), R = E.R | 0, V = E.V | 0;
    const O = bs(E.O), U = bs(E.U), P = E.P | 0, id0 = bs(Array.isArray(ID) ? ID[0] : null);
    let cfm = "V2";
    if (V >= 4){
      const nm = (E.StmF && E.StmF.v) || "Identity", cf = pdfDic(E.CF) ? E.CF[nm] : null, c = cf && cf.CFM && cf.CFM.v;
      cfm = nm === "Identity" || c === "None" ? "None" : c === "AESV2" ? "AESV2" : c === "AESV3" ? "AESV3" : "V2";
    }
    if (cfm === "None") return {dec:async b => b};
    if (R >= 5){
      const h = R === 5 ? await pdfSha("SHA-256", U.subarray(32, 40)) : await pdfHash6(U.subarray(32, 40), new Uint8Array(0));
      if (h.subarray(0, 32).some((x, i) => x !== U[i])) return null;
      const ik = R === 5 ? await pdfSha("SHA-256", U.subarray(40, 48)) : await pdfHash6(U.subarray(40, 48), new Uint8Array(0));
      const fk = await pdfAesRaw(ik.subarray(0, 32), new Uint8Array(16), bs(E.UE), false);
      return {dec:b => pdfAesDec(fk, b)};
    }
    const n = R === 2 ? 5 : Math.min(16, Math.max(5, ((E.Length | 0) || (V >= 4 ? 128 : 40)) / 8));
    let h = pdfMd5(pdfCat([PDF_PAD, O.subarray(0, 32), Uint8Array.of(P & 255, (P >> 8) & 255, (P >> 16) & 255, (P >>> 24) & 255), id0, R >= 4 && E.EncryptMetadata === false ? Uint8Array.of(255, 255, 255, 255) : new Uint8Array(0)]));
    if (R >= 3) for (let i = 0; i < 50; i++) h = pdfMd5(h.subarray(0, n));
    const key = h.slice(0, n);
    let u;   // confere a senha vazia pelo /U
    if (R === 2) u = pdfRc4(key, PDF_PAD);
    else { u = pdfRc4(key, pdfMd5(pdfCat([PDF_PAD, id0]))); for (let i = 1; i <= 19; i++) u = pdfRc4(key.map(x => x ^ i), u); }
    if (u.subarray(0, R === 2 ? 32 : 16).some((x, i) => x !== U[i])) return null;
    const aes = cfm === "AESV2";
    return {dec:async (b, num, gen) => {
      const x = new Uint8Array(n + 5 + (aes ? 4 : 0)); x.set(key);
      x[n] = num & 255; x[n + 1] = (num >> 8) & 255; x[n + 2] = (num >> 16) & 255; x[n + 3] = gen & 255; x[n + 4] = (gen >> 8) & 255;
      if (aes) x.set([0x73, 0x41, 0x6C, 0x54], n + 5);
      const k = pdfMd5(x).subarray(0, Math.min(n + 5, 16));
      return aes ? pdfAesDec(k, b) : pdfRc4(k, b);
    }};
  }

  // ---------- fontes ----------
  const PDF_GN = {space:" ", exclam:"!", quotedbl:"\"", numbersign:"#", dollar:"$", percent:"%", ampersand:"&", quotesingle:"'", quoteright:"’", quoteleft:"‘", parenleft:"(", parenright:")",
    asterisk:"*", plus:"+", comma:",", hyphen:"-", period:".", slash:"/", colon:":", semicolon:";", less:"<", equal:"=", greater:">", question:"?", at:"@", bracketleft:"[", backslash:"\\",
    bracketright:"]", asciicircum:"^", underscore:"_", grave:"`", braceleft:"{", bar:"|", braceright:"}", asciitilde:"~", quotedblleft:"“", quotedblright:"”", quotesinglbase:"‚", quotedblbase:"„",
    endash:"–", emdash:"—", bullet:"•", ellipsis:"…", ordfeminine:"ª", ordmasculine:"º", degree:"°", section:"§", paragraph:"¶", fi:"fi", fl:"fl", ff:"ff", ffi:"ffi", ffl:"ffl", copyright:"©",
    registered:"®", trademark:"™", guillemotleft:"«", guillemotright:"»", periodcentered:"·", minus:"−", multiply:"×", divide:"÷", plusminus:"±", germandbls:"ß", Euro:"€", nbspace:" ",
    sfthyphen:"-", dagger:"†", daggerdbl:"‡", florin:"ƒ", onehalf:"½", onequarter:"¼", threequarters:"¾", exclamdown:"¡", questiondown:"¿", cent:"¢", sterling:"£", yen:"¥", brokenbar:"¦",
    dieresis:"¨", acute:"´", cedilla:"¸", macron:"¯", mu:"µ", AE:"Æ", ae:"æ", OE:"Œ", oe:"œ", Oslash:"Ø", oslash:"ø", dotlessi:"ı", twosuperior:"²", threesuperior:"³", onesuperior:"¹",
    logicalnot:"¬", currency:"¤", perthousand:"‰", arrowright:"→", arrowleft:"←", checkmark:"✓", zero:"0", one:"1", two:"2", three:"3", four:"4", five:"5", six:"6", seven:"7", eight:"8", nine:"9"};
  const PDF_AC = {acute:"́", grave:"̀", circumflex:"̂", tilde:"̃", dieresis:"̈", cedilla:"̧", ring:"̊", caron:"̌"};
  function pdfGlifo(n){
    if (PDF_GN[n] !== undefined) return PDF_GN[n];
    if (/^[A-Za-z]$/.test(n)) return n;
    let m = /^uni([0-9A-Fa-f]{4})/.exec(n); if (m) return String.fromCharCode(parseInt(m[1], 16));
    m = /^u([0-9A-Fa-f]{4,6})$/.exec(n); if (m){ const c = parseInt(m[1], 16); return c < 0x110000 ? String.fromCodePoint(c) : ""; }
    m = /^([A-Za-z])(acute|grave|circumflex|tilde|dieresis|cedilla|ring|caron)$/.exec(n); if (m) return (m[1] + PDF_AC[m[2]]).normalize("NFC");
    if (/[._]/.test(n)) return n.split(/[._]/).filter(Boolean).map(pdfGlifo).join("");
    return "";
  }
  const PDF_TAB = {};
  function pdfTabela(nome){
    if (PDF_TAB[nome]) return PDF_TAB[nome];
    const b = Uint8Array.from({length:256}, (_, i) => i); let s;
    try { s = new TextDecoder(nome === "MacRomanEncoding" ? "macintosh" : "windows-1252").decode(b); } catch(_){ s = pdfBin(b); }
    const t = Array.from(s);
    if (nome === "StandardEncoding"){ t[0x27] = "’"; t[0x60] = "‘"; }
    for (let i = 0; i < 32; i++) t[i] = i === 9 ? " " : "";
    return PDF_TAB[nome] = t;
  }
  function pdfCmap(S){
    const hx = h => parseInt(h, 16), u16 = h => { if (h.length <= 2) return h ? String.fromCharCode(hx(h)) : ""; let s = ""; for (let i = 0; i + 4 <= h.length; i += 4) s += String.fromCharCode(hx(h.substr(i, 4))); return s; };
    const cs = [], map = new Map();
    for (const b of S.matchAll(/begincodespacerange([\s\S]*?)endcodespacerange/g)) for (const m of b[1].matchAll(/<([0-9a-fA-F]+)>\s*<([0-9a-fA-F]+)>/g)) cs.push({n:m[1].length >> 1, lo:hx(m[1]), hi:hx(m[2])});
    for (const b of S.matchAll(/beginbfchar([\s\S]*?)endbfchar/g)) for (const m of b[1].matchAll(/<([0-9a-fA-F]+)>\s*<([0-9a-fA-F]*)>/g)) map.set(hx(m[1]), u16(m[2]));
    for (const b of S.matchAll(/beginbfrange([\s\S]*?)endbfrange/g)) for (const m of b[1].matchAll(/<([0-9a-fA-F]+)>\s*<([0-9a-fA-F]+)>\s*(?:<([0-9a-fA-F]*)>|\[([^\]]*)\])/g)){
      const lo = hx(m[1]), hi = Math.min(hx(m[2]), lo + 65535);
      if (m[4] !== undefined){ const ds = [...m[4].matchAll(/<([0-9a-fA-F]*)>/g)].map(x => u16(x[1])); for (let c = lo; c <= hi && c - lo < ds.length; c++) map.set(c, ds[c - lo]); continue; }
      const d = u16(m[3]); if (!d) continue;
      const pre = d.slice(0, -1), base = d.charCodeAt(d.length - 1);
      for (let c = lo; c <= hi; c++) map.set(c, pre + String.fromCharCode(base + c - lo));
    }
    return {cs, map};
  }

  // ---------- o documento ----------
  async function pdfTexto(u8, prog){
    if (!(u8 instanceof Uint8Array)) u8 = new Uint8Array(u8);
    const S = pdfBin(u8);
    if (!/%PDF-/.test(S.slice(0, 1024))) throw new Error("naopdf");
    const off = new Map(), comp = new Map(), cache = new Map(), lx = pdfLexer(S); lx.refs = true;
    const reo = /(\d+)\s+(\d+)\s+obj\b/g; let m;
    while ((m = reo.exec(S))) off.set(+m[1], {at:m.index + m[0].length, g:+m[2]});   // a última versão (atualização incremental) vence
    let crypt = null;
    function obj(n){
      if (cache.has(n)) return cache.get(n);
      let o = null; cache.set(n, null);
      const e = off.get(n);
      if (e){
        lx.i = e.at; const v = lx.val(); o = {n, g:e.g, v, st:null};
        if (pdfDic(v)){
          lx.ws();
          if (S.startsWith("stream", lx.i)){
            let p = lx.i + 6; if (S[p] === "\r") p++; if (S[p] === "\n") p++;
            const len = res(v.Length);
            let fim = typeof len === "number" && len >= 0 && S.substr(p + len, 40).includes("endstream") ? p + len : -1;
            if (fim < 0){ fim = S.indexOf("endstream", p); if (fim < 0) fim = S.length; while (fim > p && (S[fim - 1] === "\n" || S[fim - 1] === "\r")) fim--; }
            o.st = u8.subarray(p, fim);
          }
        }
      } else if (comp.has(n)){
        const c = comp.get(n), l2 = pdfLexer(c.D); l2.refs = true; l2.i = c.at; o = {n, g:0, v:l2.val(), st:null};
      }
      cache.set(n, o); return o;
    }
    function res(v){ let k = 0; while (v instanceof PdfRef && k++ < 12){ const o = obj(v.n); v = o ? o.v : null; } return v; }
    async function fluxo(o){
      if (!o || !o.st) return null;
      const d = o.v; let b = o.st;
      if (crypt && !(d.Type && d.Type.v === "XRef")) b = await crypt.dec(b, o.n, o.g);
      let F = res(d.Filter), P = res(d.DecodeParms || d.DP);
      F = Array.isArray(F) ? F : F ? [F] : []; P = Array.isArray(P) ? P : [P];
      for (let k = 0; k < F.length; k++){
        const f = (res(F[k]) || {}).v, p = res(P[k]) || {};
        if (f === "FlateDecode" || f === "Fl") b = pdfPred(await pdfInflate(b), p);
        else if (f === "LZWDecode" || f === "LZW") b = pdfPred(pdfLzw(b, p.EarlyChange !== 0), p);
        else if (f === "ASCIIHexDecode" || f === "AHx") b = pdfAhx(b);
        else if (f === "ASCII85Decode" || f === "A85") b = pdfA85(b);
        else if (f !== "Crypt") return null;   // imagem (DCT, JBIG2...) não tem texto
      }
      return b;
    }
    // trailer: o mais novo vence (trailer clássico ou fluxo XRef)
    const T = {}, tr = [];
    for (const t of S.matchAll(/trailer\s*<</g)) tr.push(t.index + t[0].length - 2);
    for (const [, e] of off) if (/\/XRef\b/.test(S.substr(e.at, 600))) tr.push(e.at);
    tr.sort((a, b) => a - b).forEach(at => { lx.i = at; const d = lx.val(); if (pdfDic(d)) ["Root", "Encrypt", "ID"].forEach(k => { if (d[k] !== undefined) T[k] = d[k]; }); });
    if (T.Encrypt){
      const E = res(T.Encrypt);
      if (pdfDic(E)){
        if (E.Filter && E.Filter.v !== "Standard") throw new Error("senha");
        crypt = await pdfChave(E, res(T.ID)); if (!crypt) throw new Error("senha");
      }
    }
    // objetos comprimidos (PDF 1.5+): ficam dentro de fluxos ObjStm
    for (const [n, e] of off){
      if (!/\/ObjStm\b/.test(S.substr(e.at, 400))) continue;
      const o = obj(n); if (!o || !pdfDic(o.v) || !o.v.Type || o.v.Type.v !== "ObjStm") continue;
      const b = await fluxo(o); if (!b) continue;
      const D = pdfBin(b), first = res(o.v.First) | 0, hd = D.slice(0, first).trim().split(/\s+/).map(Number);
      for (let k = 0; k + 1 < hd.length; k += 2) if (!off.has(hd[k]) && !comp.has(hd[k])) comp.set(hd[k], {D, at:first + hd[k + 1]});
    }
    // páginas
    const pags = [], vis = new Set();
    const anda = (ref, rs, prof) => {
      if (ref instanceof PdfRef){ if (vis.has(ref.n)) return; vis.add(ref.n); }
      const d = res(ref); if (!pdfDic(d) || prof > 40) return;
      const r2 = d.Resources !== undefined ? d.Resources : rs, kids = res(d.Kids);
      if (Array.isArray(kids) && !(d.Type && d.Type.v === "Page")) kids.forEach(k => anda(k, r2, prof + 1));
      else pags.push({d, rs:r2});
    };
    const root = res(T.Root); if (pdfDic(root)) anda(root.Pages, null, 0);
    if (!pags.length) for (const [n, e] of off) if (/\/Type\s*\/Page(?![s\w])/.test(S.substr(e.at, 1500))){ const o = obj(n); if (o && pdfDic(o.v)) pags.push({d:o.v, rs:o.v.Resources}); }
    const fontes = new Map();
    async function fonte(ref){
      const k = ref instanceof PdfRef ? ref.n : null; if (k !== null && fontes.has(k)) return fontes.get(k);
      const F = res(ref), ft = {dois:false, cs:null, uni:null, enc:null, w:null, dw:1000, fc:0, wd:[], mw:0, fm:0.001};
      if (pdfDic(F)){
        const sub = F.Subtype && F.Subtype.v;
        if (sub === "Type0"){
          ft.dois = true;
          const D = res((res(F.DescendantFonts) || [])[0]);
          if (pdfDic(D)){
            if (typeof res(D.DW) === "number") ft.dw = res(D.DW);
            const W = res(D.W);
            if (Array.isArray(W)){ ft.w = new Map(); for (let i = 0; i + 1 < W.length;){ const a = res(W[i]), b = res(W[i + 1]); if (Array.isArray(b)){ b.forEach((x, j) => ft.w.set(a + j, res(x))); i += 2; } else { const c = res(W[i + 2]); for (let j = a; j <= b && j - a < 65536; j++) ft.w.set(j, c); i += 3; } } }
          }
          if (F.Encoding instanceof PdfRef){ const eb = await fluxo(obj(F.Encoding.n)); if (eb){ const cm = pdfCmap(pdfBin(eb)); if (cm.cs.length) ft.cs = cm.cs.sort((a, b) => a.n - b.n); } }
        } else {
          ft.fc = res(F.FirstChar) | 0; ft.wd = (res(F.Widths) || []).map(res);
          const fd = res(F.FontDescriptor); if (pdfDic(fd)) ft.mw = res(fd.MissingWidth) || 0;
          if (sub === "Type3"){ const fm = res(F.FontMatrix); if (Array.isArray(fm)) ft.fm = res(fm[0]) || 0.001; }
          let base = null, dif = null; const E = res(F.Encoding);
          if (E instanceof PdfNome) base = E.v; else if (pdfDic(E)){ base = E.BaseEncoding && E.BaseEncoding.v; dif = res(E.Differences); }
          ft.enc = pdfTabela(base || (sub === "Type1" && !/Arial|Times|Calibri|Verdana|Georgia|Cambria/i.test((F.BaseFont || {}).v || "") ? "StandardEncoding" : "WinAnsiEncoding")).slice();
          if (Array.isArray(dif)){ let c = 0; for (const x of dif){ const v = res(x); if (typeof v === "number") c = v; else if (v instanceof PdfNome){ if (c < 256) ft.enc[c] = pdfGlifo(v.v); c++; } } }
        }
        if (F.ToUnicode instanceof PdfRef){ const tb = await fluxo(obj(F.ToUnicode.n)); if (tb) ft.uni = pdfCmap(pdfBin(tb)).map; }
      }
      if (k !== null) fontes.set(k, ft);
      return ft;
    }
    const codigos = (s, ft) => {
      const out = [];
      if (!ft.dois){ for (let i = 0; i < s.length; i++) out.push(s.charCodeAt(i), 1); return out; }
      for (let i = 0; i < s.length;){
        let n = 2;
        if (ft.cs){ n = 0; for (const r of ft.cs){ if (i + r.n > s.length) continue; let c = 0; for (let j = 0; j < r.n; j++) c = c * 256 + s.charCodeAt(i + j); if (c >= r.lo && c <= r.hi){ n = r.n; break; } } if (!n) n = ft.cs[0].n; }
        let c = 0; for (let j = 0; j < n && i + j < s.length; j++) c = c * 256 + s.charCodeAt(i + j);
        out.push(c, n); i += n;
      }
      return out;
    };
    let semUni = 0;
    async function roda(C, rs, ctm, runs, prof){
      const L = pdfLexer(C), pilha = []; let ops = [];
      const R = pdfDic(res(rs)) ? res(rs) : {}, FR = pdfDic(res(R.Font)) ? res(R.Font) : {}, XO = pdfDic(res(R.XObject)) ? res(R.XObject) : {};
      let gs = {ctm, tc:0, tw:0, th:1, tl:0, f:null, fs:0, rise:0}, tm = [1, 0, 0, 1, 0, 0], tlm = tm;
      const mostra = s => {
        const ft = gs.f; if (!ft || !(s instanceof PdfStr)) return;
        const cs = codigos(s.v, ft), M = pdfMul(tm, gs.ctm), trm = pdfMul([gs.fs * gs.th, 0, 0, gs.fs, 0, gs.rise], M);
        let t = "", adv = 0;
        for (let i = 0; i < cs.length; i += 2){
          const c = cs[i], n = cs[i + 1];
          let u = ft.uni && ft.uni.has(c) ? ft.uni.get(c) : ft.enc ? ft.enc[c] || "" : "";
          if (!u && ft.dois && !ft.uni) semUni++;
          t += u;
          const w = ft.dois ? (ft.w && ft.w.has(c) ? ft.w.get(c) : ft.dw) : (typeof ft.wd[c - ft.fc] === "number" ? ft.wd[c - ft.fc] : ft.mw || (c === 32 ? 250 : 500));
          adv += ((w || 0) * ft.fm * gs.fs + gs.tc + (n === 1 && c === 32 ? gs.tw : 0)) * gs.th;
        }
        tm = pdfMul([1, 0, 0, 1, adv, 0], tm);
        const h = Math.hypot(trm[2], trm[3]) || 1, gira = Math.abs(Math.atan2(trm[1], trm[0])) > 0.17;
        if (!gira && t) runs.push({x:trm[4], y:trm[5], x2:trm[4] + adv * M[0], h, t});
      };
      for (;;){
        const v = L.val(); if (v === undefined) break;
        if (!(v instanceof PdfOp)){ ops.push(v); if (ops.length > 40) ops.shift(); continue; }
        const op = v.v, a = ops; ops = [];
        const num = k => typeof a[k] === "number" ? a[k] : 0;
        switch (op){
          case "q": pilha.push(Object.assign({}, gs)); break;
          case "Q": if (pilha.length) gs = pilha.pop(); break;
          case "cm": if (a.length >= 6) gs.ctm = pdfMul(a.slice(-6).map(x => +x || 0), gs.ctm); break;
          case "BT": tm = tlm = [1, 0, 0, 1, 0, 0]; break;
          case "Tf": gs.f = a[0] instanceof PdfNome && FR[a[0].v] !== undefined ? await fonte(FR[a[0].v]) : null; gs.fs = num(1); break;
          case "Tc": gs.tc = num(0); break; case "Tw": gs.tw = num(0); break; case "Tz": gs.th = num(0) / 100; break;
          case "TL": gs.tl = num(0); break; case "Ts": gs.rise = num(0); break;
          case "TD": gs.tl = -num(1); tm = tlm = pdfMul([1, 0, 0, 1, num(0), num(1)], tlm); break;
          case "Td": tm = tlm = pdfMul([1, 0, 0, 1, num(0), num(1)], tlm); break;
          case "Tm": if (a.length >= 6) tm = tlm = a.slice(-6).map(x => +x || 0); break;
          case "T*": tm = tlm = pdfMul([1, 0, 0, 1, 0, -gs.tl], tlm); break;
          case "Tj": mostra(a[a.length - 1]); break;
          case "'": tm = tlm = pdfMul([1, 0, 0, 1, 0, -gs.tl], tlm); mostra(a[a.length - 1]); break;
          case "\"": gs.tw = num(0); gs.tc = num(1); tm = tlm = pdfMul([1, 0, 0, 1, 0, -gs.tl], tlm); mostra(a[2]); break;
          case "TJ": for (const x of Array.isArray(a[0]) ? a[0] : []){ if (typeof x === "number") tm = pdfMul([1, 0, 0, 1, -x / 1000 * gs.fs * gs.th, 0], tm); else mostra(x); } break;
          case "Do": {
            const r = a[0] instanceof PdfNome ? XO[a[0].v] : null;
            if (r instanceof PdfRef && prof < 5 && !roda.vis.has(r.n)){
              const o = obj(r.n);
              if (o && pdfDic(o.v) && o.v.Subtype && o.v.Subtype.v === "Form"){
                roda.vis.add(r.n); const b = await fluxo(o); roda.vis.delete(r.n);
                const mt = res(o.v.Matrix);
                if (b) await roda(pdfBin(b), o.v.Resources !== undefined ? o.v.Resources : rs, pdfMul(Array.isArray(mt) && mt.length === 6 ? mt.map(x => +res(x) || 0) : [1, 0, 0, 1, 0, 0], gs.ctm), runs, prof + 1);
              }
            }
            break;
          }
          case "ID": { const re = /\sEI(?=\s|$)/g; re.lastIndex = L.i; const mm = re.exec(C); L.i = mm ? mm.index + 3 : C.length; break; }
        }
      }
    }
    roda.vis = new Set();
    // linhas da página: quebra quando a altura muda; espaço quando há vão; parágrafo quando o vão entre linhas é maior que o normal
    const linhas = runs => {
      const ls = []; let cur = null, ult = null;
      for (const r of runs){
        if (ult && r.t === ult.t && r.x < ult.x + Math.max(0.6, (ult.x2 - ult.x) * 0.45) && r.x > ult.x - 0.6 && Math.abs(r.y - ult.y) < r.h * 0.2) continue;   // negrito simulado (o mesmo texto de novo, quase no mesmo lugar)
        const hh = cur ? Math.max(1, Math.min(cur.h, r.h)) : 1;
        if (!cur || Math.abs(cur.y - r.y) > hh * 0.5){ if (cur) ls.push(cur); cur = {t:r.t, y:r.y, h:r.h, x2:r.x2}; }
        else {
          const gap = r.x - cur.x2;
          if ((gap > hh * 0.15 || gap < -hh * 2) && !/\s$/.test(cur.t) && !/^\s/.test(r.t)) cur.t += " ";
          cur.t += r.t; cur.x2 = r.x2; cur.h = Math.max(cur.h, r.h);
        }
        ult = r;
      }
      if (cur) ls.push(cur);
      const dys = []; for (let i = 1; i < ls.length; i++){ const dy = ls[i - 1].y - ls[i].y; if (dy > 0 && dy < ls[i].h * 3) dys.push(dy); }
      dys.sort((a, b) => a - b); const med = dys.length ? dys[dys.length >> 1] : 0, out = [];
      ls.forEach((l, i) => {
        const t = l.t.replace(/[\s ]+/g, " ").trim(); if (!t) return;
        if (i && out.length){ const dy = ls[i - 1].y - l.y; if (dy < 0 || (med && dy > med * 1.35) || dy > l.h * 3) out.push(""); }
        out.push(t);
      });
      return out;
    };
    const pgs = [];
    for (let k = 0; k < pags.length; k++){
      if (prog && (k % 4 === 0 || k === pags.length - 1)){ prog(k + 1, pags.length); await new Promise(r => setTimeout(r, 0)); }
      const {d, rs} = pags[k]; let C = res(d.Contents); const partes = [];
      for (const c of Array.isArray(C) ? C : [d.Contents]){ if (c instanceof PdfRef){ const b = await fluxo(obj(c.n)); if (b) partes.push(pdfBin(b)); } }
      const runs = [];
      try { await roda(partes.join("\n"), rs, [1, 0, 0, 1, 0, 0], runs, 0); } catch(_){}
      pgs.push(linhas(runs));
    }
    // cabeçalho e rodapé: linha da borda da página que se repete em metade das páginas (número da página não conta)
    if (pgs.length >= 4){
      const ch = l => l.replace(/\d+/g, "#").replace(/\s+/g, " ").trim().toLowerCase(), cont = new Map();
      const borda = ls => { const ix = ls.map((l, i) => l ? i : -1).filter(i => i >= 0); return new Set(ix.slice(0, 2).concat(ix.slice(-2))); };
      pgs.forEach(ls => { const b = borda(ls); new Set([...b].map(i => ch(ls[i]))).forEach(x => cont.set(x, (cont.get(x) || 0) + 1)); });
      const lim = Math.max(3, pgs.length * 0.5), q = /^\s*(\d{1,3}\s*[.)\-–]|\(?[A-Ea-e]\))/;
      pgs.forEach((ls, k) => { const b = borda(ls); pgs[k] = ls.filter((l, i) => !(b.has(i) && l.length < 160 && !q.test(l) && cont.get(ch(l)) >= lim)); });
    }
    const vazias = pgs.filter(ls => !ls.join("").replace(/\s/g, "")).length;
    const texto = pgs.map(ls => ls.join("\n")).join("\n\n").replace(/[\ufb00-\ufb06]/g, c => ["ff", "fi", "fl", "ffi", "ffl", "st", "st"][c.charCodeAt(0) - 0xfb00])
      .replace(/([a-zà-ÿ])-\n(?=[a-zà-ÿ]{2})/g, "$1").replace(/[\u00ad\u200b\ufeff]/g, "").replace(/\n{3,}/g, "\n\n").trim();   // palavra partida no fim da linha volta inteira
    return {texto, paginas:pags.length, vazias, semUni, protegido:!!crypt};
  }
