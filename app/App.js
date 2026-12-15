import React, { useState, useEffect, useRef, useCallback } from 'react';
import { BackHandler, Linking, Share, StatusBar } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import * as Speech from 'expo-speech';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system';
// The whole UI is one self-contained HTML page built by web/build.mjs (same page as the website).
import WEB_HTML from './webHtml';

const BG = '#B54708';

export default function App() {
  const [key, setKey] = useState(0);
  const webRef = useRef(null);
  const voicesRef = useRef(null);

  // Send an event into the page: window.__native(msg)
  const toWeb = useCallback((msg) => {
    if (webRef.current) webRef.current.injectJavaScript(`window.__native && window.__native(${JSON.stringify(msg)}); true;`);
  }, []);

  // Android back button is decided inside the page
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (webRef.current) webRef.current.injectJavaScript('window.__back && window.__back(); true;');
      return true;
    });
    return () => sub.remove();
  }, []);

  const loadVoices = async () => {
    if (!voicesRef.current) {
      try { voicesRef.current = await Speech.getAvailableVoicesAsync(); } catch (e) { voicesRef.current = []; }
    }
    return voicesRef.current;
  };
  const hasVoice = async (code) => {
    const base = String(code).split('-')[0].toLowerCase();
    return (await loadVoices()).some((v) => String(v.language).replace('_', '-').toLowerCase().split('-')[0] === base);
  };

  // Text to speech with the phone's voice; the page is told when each piece finishes so it can play the next one.
  const speak = async (m) => {
    Speech.stop();
    const opts = {
      language: m.lang, rate: m.rate || 1, pitch: m.pitch || 1,
      onDone: () => toWeb({ t: 'ttsDone', id: m.id }),
      onStopped: () => toWeb({ t: 'ttsStopped', id: m.id }),
      onError: () => toWeb({ t: 'ttsMissing', id: m.id, text: m.text, code: m.code, lang: m.lang, rate: m.rate }),
    };
    if (m.voice) opts.voice = m.voice;
    if (m.voice || (await hasVoice(m.code || m.lang))) Speech.speak(m.text, opts);
    else toWeb({ t: 'ttsMissing', id: m.id, text: m.text, code: m.code, lang: m.lang, rate: m.rate });
  };
  const sendVoices = async (code) => {
    const list = (await loadVoices()).map((v) => ({ id: v.identifier, name: v.name, lang: v.language, quality: v.quality }));
    toWeb({ t: 'voiceList', code, voices: list });
  };

  // Turn an HTML page into a real PDF file and offer to save / share / open it.
  const makePdf = async (m) => {
    try {
      const { uri } = await Print.printToFileAsync({ html: m.html, base64: false });
      const safe = String(m.name || 'HindavaDharma').replace(/[^A-Za-z0-9 _.-]/g, '').trim() || 'HindavaDharma';
      const dest = FileSystem.cacheDirectory + safe + '.pdf';
      try { await FileSystem.deleteAsync(dest, { idempotent: true }); await FileSystem.moveAsync({ from: uri, to: dest }); } catch (e) {}
      const file = (await FileSystem.getInfoAsync(dest)).exists ? dest : uri;
      toWeb({ t: 'pdfDone' });
      await Sharing.shareAsync(file, { mimeType: 'application/pdf', dialogTitle: safe, UTI: 'com.adobe.pdf' });
    } catch (e) {
      toWeb({ t: 'pdfError', error: String(e && e.message ? e.message : e) });
    }
  };

  const onMessage = (e) => {
    let m; try { m = JSON.parse(e.nativeEvent.data); } catch (err) { return; }
    switch (m.t) {
      case 'exit': BackHandler.exitApp(); break;
      case 'speak': speak(m); break;
      case 'stopSpeak': Speech.stop(); break;
      case 'voices': sendVoices(m.code); break;
      case 'pdf': makePdf(m); break;
      case 'open': if (/^https:\/\//.test(m.url)) Linking.openURL(m.url).catch(() => {}); break;
      case 'share': Share.share({ message: m.text }).catch(() => {}); break;
    }
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: BG }} edges={['top', 'bottom', 'left', 'right']}>
        <StatusBar barStyle="light-content" backgroundColor={BG} />
        <WebView
          key={key}
          ref={webRef}
          onRenderProcessGone={() => setKey((k) => k + 1)}
          onMessage={onMessage}
          style={{ flex: 1, backgroundColor: '#FFF4E6' }}
          originWhitelist={['*']}
          source={{ html: WEB_HTML, baseUrl: 'https://localhost' }}
          javaScriptEnabled
          domStorageEnabled
          bounces={false}
          overScrollMode="never"
          setSupportMultipleWindows={false}
          mediaPlaybackRequiresUserAction={false}
          textZoom={100}
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
