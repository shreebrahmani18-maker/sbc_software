import React, { useEffect, useRef, useState } from "react";
import { TextInput, TextInputProps, View, Text, Pressable, StyleSheet } from "react-native";
import { transliterateToGujarati, getTransliterationCandidates } from "../i18n/gujaratiTransliteration";

const NAVY = "#1B3A76";

// Drop-in replacement for TextInput that transliterates Latin keystrokes into Gujarati live,
// the way Google's Gujarati Input Tools does (type "kem cho", see "કેમ છો" appear as you type) --
// plus a Google-Input-Tools-style suggestion strip: while a word is being composed, a row of
// alternate readings (different vowel lengths, retroflex vs dental) appears below the field so
// ambiguous typing ("tarikh" -> તારીખ vs તરિખ) can be corrected with a tap instead of respelling.
//
// How it works: the component is controlled (parent owns `value`/`onChangeText` and only ever
// sees/sets Gujarati text). Internally we track `pendingLatin` — the raw Latin letters typed for
// the CURRENT word since the last space/punctuation — and how many trailing Gujarati characters
// on screen correspond to it. Each keystroke: strip those trailing characters, re-transliterate the
// updated pendingLatin, and splice the result back in. A space/punctuation "commits" the word.
// Tapping a suggestion swaps in that alternate reading and commits immediately.
//
// Anything that doesn't look like simple forward-typing or backspacing at the cursor (paste, mid-word
// edits) falls back to accepting the new text verbatim, untransliterated — safe default, no crashes,
// just no live conversion for that edit.
export function GujaratiTextInput(props: TextInputProps) {
  const { value, onChangeText, ...rest } = props;

  const lastRenderedValue = useRef<string>(value ?? "");
  const pendingGujaratiLength = useRef<number>(0);
  const [pendingLatin, setPendingLatin] = useState("");

  // If the parent changed `value` to something we didn't produce ourselves (loading a record,
  // resetting the form, etc.), treat it as fully "committed" — stop tracking any Latin composition.
  useEffect(() => {
    if (value !== lastRenderedValue.current) {
      lastRenderedValue.current = value ?? "";
      pendingGujaratiLength.current = 0;
      setPendingLatin("");
    }
  }, [value]);

  const commitPendingWith = (gujaratiWord: string) => {
    const old = lastRenderedValue.current;
    const committedPrefix = old.slice(0, old.length - pendingGujaratiLength.current);
    const next = committedPrefix + gujaratiWord;
    pendingGujaratiLength.current = 0;
    lastRenderedValue.current = next;
    setPendingLatin("");
    onChangeText?.(next);
  };

  const updatePendingWith = (newLatin: string) => {
    const old = lastRenderedValue.current;
    const newGujarati = transliterateToGujarati(newLatin);
    const committedPrefix = old.slice(0, old.length - pendingGujaratiLength.current);
    const next = committedPrefix + newGujarati;
    pendingGujaratiLength.current = newGujarati.length;
    lastRenderedValue.current = next;
    setPendingLatin(newLatin);
    onChangeText?.(next);
  };

  const handleChangeText = (nativeNewValue: string) => {
    const old = lastRenderedValue.current;

    // Simple forward append of exactly one character at the end.
    if (nativeNewValue.length === old.length + 1 && nativeNewValue.startsWith(old)) {
      const typedChar = nativeNewValue[nativeNewValue.length - 1];

      if (/[a-zA-Z]/.test(typedChar)) {
        updatePendingWith(pendingLatin + typedChar);
        return;
      }

      // Non-letter (space/punctuation/digit): commit the current word as-is and pass the char through.
      pendingGujaratiLength.current = 0;
      setPendingLatin("");
      lastRenderedValue.current = nativeNewValue;
      onChangeText?.(nativeNewValue);
      return;
    }

    // Simple backspace of exactly one character at the end.
    if (nativeNewValue.length === old.length - 1 && old.startsWith(nativeNewValue)) {
      if (pendingLatin.length > 0) {
        updatePendingWith(pendingLatin.slice(0, -1));
        return;
      }
      // Backspacing into already-committed text -- just accept the truncation.
      lastRenderedValue.current = nativeNewValue;
      onChangeText?.(nativeNewValue);
      return;
    }

    // Anything else (paste, mid-word insert/delete, select-all replace, etc.): accept verbatim.
    pendingGujaratiLength.current = 0;
    setPendingLatin("");
    lastRenderedValue.current = nativeNewValue;
    onChangeText?.(nativeNewValue);
  };

  const candidates = pendingLatin ? getTransliterationCandidates(pendingLatin) : [];

  return (
    <View>
      <TextInput {...rest} value={value} onChangeText={handleChangeText} />
      {candidates.length > 1 ? (
        <View style={styles.suggestionRow}>
          {candidates.map((c, idx) => (
            <Pressable key={c} style={styles.suggestionChip} onPress={() => commitPendingWith(c)}>
              <Text style={styles.suggestionText}>
                {idx + 1}. {c}
              </Text>
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  suggestionRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 4,
  },
  suggestionChip: {
    backgroundColor: "#f0f4fb",
    borderWidth: 1,
    borderColor: NAVY,
    borderRadius: 4,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  suggestionText: {
    fontSize: 13,
    color: NAVY,
  },
});
