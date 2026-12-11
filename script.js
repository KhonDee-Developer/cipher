"use strict";

const cipherButtons = document.querySelectorAll(".cipher-option");
const caesarSettings = document.querySelector("#caesar-settings");
const caesarShift = document.querySelector("#caesar-shift");
const enigmaSettings = document.querySelector("#enigma-settings");
const enigmaPosition = document.querySelector("#enigma-position");
const rotorInputs = [
  document.querySelector("#rotor-left"),
  document.querySelector("#rotor-middle"),
  document.querySelector("#rotor-right")
];
const ringInputs = [
  document.querySelector("#ring-left"),
  document.querySelector("#ring-middle"),
  document.querySelector("#ring-right")
];
const reflectorInput = document.querySelector("#reflector");
const plugboardInput = document.querySelector("#plugboard");
const resetEnigmaButton = document.querySelector("#reset-enigma");
const keySettings = document.querySelector("#key-settings");
const keyInput = document.querySelector("#secret-key");
const toggleKeyButton = document.querySelector("#toggle-key");
const cipherNote = document.querySelector("#cipher-note");
const encryptForm = document.querySelector("#encrypt-form");
const decryptForm = document.querySelector("#decrypt-form");
const plainInput = document.querySelector("#plain-input");
const cipherInput = document.querySelector("#cipher-input");
const cipherOutput = document.querySelector("#cipher-output");
const plainOutput = document.querySelector("#plain-output");
const encryptError = document.querySelector("#encrypt-error");
const decryptError = document.querySelector("#decrypt-error");
const encryptStatus = document.querySelector("#encrypt-status");
const decryptStatus = document.querySelector("#decrypt-status");
const copyCipherButton = document.querySelector("#copy-cipher");
const copyPlainButton = document.querySelector("#copy-plain");
const sendToDecryptButton = document.querySelector("#send-to-decrypt");
const toggleToolButton = document.querySelector("#toggle-tool");
const closeToolButton = document.querySelector("#close-tool");
const tool = document.querySelector("#tool");

const ROTORS = {
  I: { wiring: "EKMFLGDQVZNTOWYHXUSPAIBRCJ", notch: "Q" },
  II: { wiring: "AJDKSIRUXBLHWTMCQGZNPYFVOE", notch: "E" },
  III: { wiring: "BDFHJLCPRTXVZNYEIWGAKMUSQO", notch: "V" },
  IV: { wiring: "ESOVPZJAYQUIRHXLNFTGKDCMWB", notch: "J" },
  V: { wiring: "VZBRGITYUPSDNHLXAWMJQOFECK", notch: "Z" }
};
const REFLECTORS = {
  B: "YRUHQSLDPXNGOKMIEBFZCWVJAT",
  C: "FVPJIAOYEDRZXWGCTKUQSBNMHL"
};
const CIPHER_NOTES = {
  caesar: "A–Z ใช้ Caesar ปกติ ข้อความภาษาไทย/สัญลักษณ์จะแปลงเป็น UTF‑8 ก่อนเข้ารหัส และมี ~ นำหน้า",
  enigma: "ปรับโรเตอร์ วงแหวน ตำแหน่งเริ่มต้น Reflector B/C และ Plugboard ได้; ภาษาไทยใช้ UTF‑8 bridge",
  unicode: "Chao Cipher เวอร์ชันนี้ใช้ XOR กับกุญแจที่วนซ้ำ แล้วแปลงผลเป็น Base64 รองรับทุกภาษา"
};
const EXAMPLES = {
  caesar: "Attack at dawn! สวัสดี 123",
  enigma: "HELLO! สวัสดี 123",
  unicode: "สวัสดี! นี่คือข้อความ_123"
};

let cipher = "unicode";

function xorWithKey(data, key) {
  if (key.length === 0) {
    throw new Error("กรุณาใส่กุญแจข้อความ");
  }

  return data.map((byte, index) => byte ^ key[index % key.length]);
}

function bytesToBase64(bytes) {
  let binary = "";
  const chunkSize = 0x8000;

  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + chunkSize));
  }

  return btoa(binary);
}

function base64ToBytes(value) {
  const isValidBase64 = /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/;
  if (!isValidBase64.test(value)) {
    throw new Error("รูปแบบข้อความเข้ารหัสไม่ถูกต้อง");
  }

  return Uint8Array.from(atob(value), (character) => character.charCodeAt(0));
}

function xorEncrypt(message, key) {
  const encoder = new TextEncoder();
  return bytesToBase64(xorWithKey(encoder.encode(message), encoder.encode(key)));
}

function xorDecrypt(ciphertext, key) {
  const decrypted = xorWithKey(base64ToBytes(ciphertext), new TextEncoder().encode(key));

  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(decrypted);
  } catch {
    throw new Error("ถอดรหัสไม่ได้ ตรวจสอบกุญแจข้อความอีกครั้ง");
  }
}

function encodeTextEnvelope(message) {
  const bytes = new TextEncoder().encode(message);
  let encoded = "";

  for (const byte of bytes) {
    encoded += String.fromCharCode(65 + (byte >> 4), 65 + (byte & 15));
  }

  return encoded;
}

function decodeTextEnvelope(encoded) {
  if (encoded.length % 2 !== 0 || !/^[A-P]*$/.test(encoded)) {
    throw new Error("ข้อความถอดกลับไม่ถูกต้อง ตรวจสอบรหัสและค่าเริ่มต้น");
  }

  const bytes = new Uint8Array(encoded.length / 2);
  for (let index = 0; index < encoded.length; index += 2) {
    const high = encoded.charCodeAt(index) - 65;
    const low = encoded.charCodeAt(index + 1) - 65;
    bytes[index / 2] = high * 16 + low;
  }

  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    throw new Error("ข้อความถอดกลับไม่ถูกต้อง ตรวจสอบรหัสและค่าเริ่มต้น");
  }
}

function caesarTransform(message, shift) {
  return message.replace(/[a-z]/gi, (character) => {
    const firstLetter = character >= "a" && character <= "z" ? 97 : 65;
    const letterIndex = character.charCodeAt(0) - firstLetter;
    return String.fromCharCode(firstLetter + (letterIndex + shift + 26) % 26);
  });
}

function getCaesarShift() {
  const shift = Number(caesarShift.value);
  if (!Number.isInteger(shift) || shift < 1 || shift > 25) {
    throw new Error("จำนวนที่เลื่อนต้องอยู่ระหว่าง 1 ถึง 25");
  }
  return shift;
}

function caesarEncrypt(message) {
  const shift = getCaesarShift();
  if (/^[A-Za-z]+$/.test(message)) {
    return caesarTransform(message, shift);
  }
  return `~${caesarTransform(encodeTextEnvelope(message), shift)}`;
}

function caesarDecrypt(message) {
  const shift = getCaesarShift();
  if (message.startsWith("~")) {
    const decodedEnvelope = caesarTransform(message.slice(1), -shift);
    return decodeTextEnvelope(decodedEnvelope);
  }
  if (!/^[A-Za-z]+$/.test(message)) {
    throw new Error("ใช้ A–Z เท่านั้น หรือวางรหัส UTF-8 ที่ขึ้นต้นด้วย ~");
  }
  return caesarTransform(message, -shift);
}

function rotorForward(signal, rotor, position, ring) {
  const shifted = (signal + position - ring + 26) % 26;
  const wired = rotor.wiring.charCodeAt(shifted) - 65;
  return (wired - position + ring + 26) % 26;
}

function rotorBackward(signal, rotor, position, ring) {
  const shifted = (signal + position - ring + 26) % 26;
  const wired = rotor.wiring.indexOf(String.fromCharCode(shifted + 65));
  return (wired - position + ring + 26) % 26;
}

function enigmaTransform(message, settings) {
  if (!/^[A-Z]+$/.test(message)) {
    throw new Error("Enigma รับเฉพาะ A–Z ในโหมดตรง");
  }

  const { rotors, rings, positions, reflector, plugboard } = settings;
  const rotorList = rotors.map((name) => ROTORS[name]);
  const output = [];

  for (const character of message) {
    const middleNotch = (rotorList[1].notch.charCodeAt(0) - 65 - rings[1] + 26) % 26;
    const rightNotch = (rotorList[2].notch.charCodeAt(0) - 65 - rings[2] + 26) % 26;
    const middleAtNotch = positions[1] === middleNotch;
    const rightAtNotch = positions[2] === rightNotch;

    if (middleAtNotch) {
      positions[0] = (positions[0] + 1) % 26;
    }
    if (middleAtNotch || rightAtNotch) {
      positions[1] = (positions[1] + 1) % 26;
    }
    positions[2] = (positions[2] + 1) % 26;

    let signal = plugboard[character.charCodeAt(0) - 65];
    for (let rotorIndex = 2; rotorIndex >= 0; rotorIndex -= 1) {
      signal = rotorForward(signal, rotorList[rotorIndex], positions[rotorIndex], rings[rotorIndex]);
    }

    signal = reflector.charCodeAt(signal) - 65;

    for (let rotorIndex = 0; rotorIndex <= 2; rotorIndex += 1) {
      signal = rotorBackward(signal, rotorList[rotorIndex], positions[rotorIndex], rings[rotorIndex]);
    }

    signal = plugboard[signal];
    output.push(String.fromCharCode(signal + 65));
  }

  return output.join("");
}

function getEnigmaSettings() {
  const rotorNames = rotorInputs.map((input) => input.value);
  if (new Set(rotorNames).size !== rotorNames.length) {
    throw new Error("เลือกโรเตอร์ 3 ตัวไม่ซ้ำกัน");
  }

  const positionText = enigmaPosition.value.toUpperCase();
  enigmaPosition.value = positionText;
  if (!/^[A-Z]{3}$/.test(positionText)) {
    throw new Error("ตำแหน่งเริ่มต้นต้องเป็น A–Z จำนวน 3 ตัว เช่น AAA");
  }

  const rings = ringInputs.map((input) => Number(input.value));
  if (rings.some((ring) => !Number.isInteger(ring) || ring < 1 || ring > 26)) {
    throw new Error("วงแหวนแต่ละวงต้องมีค่าตั้งแต่ 1 ถึง 26");
  }

  const pairs = plugboardInput.value.trim()
    ? plugboardInput.value.trim().toUpperCase().split(/\s+/)
    : [];
  if (pairs.length > 10 || pairs.some((pair) => !/^[A-Z]{2}$/.test(pair))) {
    throw new Error("Plugboard ใช้คู่ A–Z คั่นด้วยช่องว่างได้สูงสุด 10 คู่ เช่น AB CD");
  }

  const usedLetters = new Set();
  const plugboard = Array.from({ length: 26 }, (_, index) => index);
  for (const pair of pairs) {
    const first = pair.charCodeAt(0) - 65;
    const second = pair.charCodeAt(1) - 65;
    if (first === second || usedLetters.has(first) || usedLetters.has(second)) {
      throw new Error("Plugboard ห้ามใช้ตัวอักษรซ้ำในหลายคู่");
    }
    usedLetters.add(first);
    usedLetters.add(second);
    plugboard[first] = second;
    plugboard[second] = first;
  }

  return {
    rotors: rotorNames,
    rings: rings.map((ring) => ring - 1),
    positions: Array.from(positionText, (letter) => letter.charCodeAt(0) - 65),
    reflector: REFLECTORS[reflectorInput.value],
    plugboard
  };
}

function enigmaEncrypt(message) {
  const settings = getEnigmaSettings();
  if (/^[A-Z]+$/.test(message)) {
    return enigmaTransform(message, settings);
  }
  const envelope = encodeTextEnvelope(message);
  return `~${enigmaTransform(envelope, settings)}`;
}

function enigmaDecrypt(message) {
  const settings = getEnigmaSettings();
  if (message.startsWith("~")) {
    return decodeTextEnvelope(enigmaTransform(message.slice(1), settings));
  }
  return enigmaTransform(message, settings);
}

function encryptMessage(message) {
  if (cipher === "caesar") {
    return caesarEncrypt(message);
  }
  if (cipher === "enigma") {
    return enigmaEncrypt(message);
  }
  return xorEncrypt(message, keyInput.value);
}

function decryptMessage(message) {
  if (cipher === "caesar") {
    return caesarDecrypt(message);
  }
  if (cipher === "enigma") {
    return enigmaDecrypt(message);
  }
  return xorDecrypt(message, keyInput.value);
}

function clearResultFields() {
  cipherOutput.value = "";
  plainOutput.value = "";
  copyCipherButton.disabled = true;
  copyPlainButton.disabled = true;
  sendToDecryptButton.disabled = true;
  encryptStatus.textContent = "";
  decryptStatus.textContent = "";
  encryptError.hidden = true;
  decryptError.hidden = true;
}

function setCipher(nextCipher) {
  cipher = nextCipher;
  caesarSettings.hidden = cipher !== "caesar";
  enigmaSettings.hidden = cipher !== "enigma";
  keySettings.hidden = cipher !== "unicode";
  cipherNote.textContent = CIPHER_NOTES[cipher];

  cipherButtons.forEach((button) => {
    const isSelected = button.dataset.cipher === cipher;
    button.classList.toggle("is-selected", isSelected);
    button.setAttribute("aria-pressed", String(isSelected));
  });

  clearResultFields();
}

function resetEnigmaSettings() {
  rotorInputs.forEach((input, index) => {
    input.value = ["I", "II", "III"][index];
  });
  ringInputs.forEach((input) => {
    input.value = "1";
  });
  enigmaPosition.value = "AAA";
  reflectorInput.value = "B";
  plugboardInput.value = "";
  clearResultFields();
}

async function copyText(textarea, statusElement) {
  try {
    await navigator.clipboard.writeText(textarea.value);
  } catch {
    textarea.focus();
    textarea.select();
    if (!document.execCommand("copy")) {
      statusElement.textContent = "คัดลอกไม่สำเร็จ เลือกข้อความแล้วคัดลอกเองได้";
      return;
    }
  }

  statusElement.textContent = "คัดลอกแล้ว";
}

function setToolOpen(isOpen) {
  if (isOpen) {
    if (tool.open) return;
    tool.showModal();
    toggleToolButton.setAttribute("aria-expanded", "true");
    toggleToolButton.innerHTML = 'ปิดเครื่องมือ <span aria-hidden="true">↑</span>';
    closeToolButton.focus();
    return;
  }

  if (!tool.open) return;
  tool.close();
  toggleToolButton.setAttribute("aria-expanded", "false");
  toggleToolButton.innerHTML = 'เปิดเครื่องมือ <span aria-hidden="true">↓</span>';
  toggleToolButton.focus();
}

cipherButtons.forEach((button) => {
  button.addEventListener("click", () => setCipher(button.dataset.cipher));
});

toggleToolButton.addEventListener("click", () => setToolOpen(!tool.open));
closeToolButton.addEventListener("click", () => setToolOpen(false));
tool.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    event.preventDefault();
    setToolOpen(false);
  }
});
tool.addEventListener("cancel", (event) => {
  event.preventDefault();
  setToolOpen(false);
});

toggleKeyButton.addEventListener("click", () => {
  const isVisible = keyInput.type === "text";
  keyInput.type = isVisible ? "password" : "text";
  toggleKeyButton.textContent = isVisible ? "แสดง" : "ซ่อน";
  toggleKeyButton.setAttribute("aria-pressed", String(!isVisible));
});

document.querySelector("#example-button").addEventListener("click", () => {
  plainInput.value = EXAMPLES[cipher];
  plainInput.focus();
});

document.querySelector("#clear-encrypt").addEventListener("click", () => {
  plainInput.value = "";
  cipherOutput.value = "";
  copyCipherButton.disabled = true;
  sendToDecryptButton.disabled = true;
  encryptStatus.textContent = "";
  encryptError.hidden = true;
  plainInput.focus();
});

document.querySelector("#clear-decrypt").addEventListener("click", () => {
  cipherInput.value = "";
  plainOutput.value = "";
  copyPlainButton.disabled = true;
  decryptStatus.textContent = "";
  decryptError.hidden = true;
  cipherInput.focus();
});

resetEnigmaButton.addEventListener("click", resetEnigmaSettings);

encryptForm.addEventListener("submit", (event) => {
  event.preventDefault();
  encryptError.hidden = true;
  encryptStatus.textContent = "";

  try {
    cipherOutput.value = encryptMessage(plainInput.value);
    copyCipherButton.disabled = false;
    sendToDecryptButton.disabled = false;
    encryptStatus.textContent = "เข้ารหัสแล้ว";
  } catch (error) {
    cipherOutput.value = "";
    copyCipherButton.disabled = true;
    sendToDecryptButton.disabled = true;
    encryptError.textContent = error instanceof Error ? error.message : "เข้ารหัสไม่สำเร็จ";
    encryptError.hidden = false;
  }
});

decryptForm.addEventListener("submit", (event) => {
  event.preventDefault();
  decryptError.hidden = true;
  decryptStatus.textContent = "";

  try {
    plainOutput.value = decryptMessage(cipherInput.value);
    copyPlainButton.disabled = false;
    decryptStatus.textContent = "ถอดรหัสแล้ว";
  } catch (error) {
    plainOutput.value = "";
    copyPlainButton.disabled = true;
    decryptError.textContent = error instanceof Error ? error.message : "ถอดรหัสไม่สำเร็จ";
    decryptError.hidden = false;
  }
});

sendToDecryptButton.addEventListener("click", () => {
  cipherInput.value = cipherOutput.value;
  cipherInput.focus();
  decryptStatus.textContent = "";
  decryptError.hidden = true;
});

copyCipherButton.addEventListener("click", () => copyText(cipherOutput, encryptStatus));
copyPlainButton.addEventListener("click", () => copyText(plainOutput, decryptStatus));

caesarShift.addEventListener("input", clearResultFields);
enigmaPosition.addEventListener("input", clearResultFields);
ringInputs.forEach((input) => input.addEventListener("input", clearResultFields));
rotorInputs.forEach((input) => input.addEventListener("change", clearResultFields));
reflectorInput.addEventListener("change", clearResultFields);
plugboardInput.addEventListener("input", clearResultFields);
keyInput.addEventListener("input", clearResultFields);
plainInput.addEventListener("input", () => {
  cipherOutput.value = "";
  copyCipherButton.disabled = true;
  sendToDecryptButton.disabled = true;
  encryptStatus.textContent = "";
  encryptError.hidden = true;
});
cipherInput.addEventListener("input", () => {
  plainOutput.value = "";
  copyPlainButton.disabled = true;
  decryptStatus.textContent = "";
  decryptError.hidden = true;
});
