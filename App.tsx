import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { TextAreaWithControls } from './components/TextAreaWithControls';
import { CopyIcon, CodeBracketIcon } from './components/icons';
import { TextFormat } from './types';
import { convertToMarkdown, convertToJson } from './services/geminiService';

const detectFormat = (text: string): TextFormat => {
  const trimmedText = text.trim();
  if (!trimmedText) return TextFormat.PLAIN;

  if (
    (trimmedText.startsWith('{') && trimmedText.endsWith('}')) ||
    (trimmedText.startsWith('[') && trimmedText.endsWith(']'))
  ) {
    try {
      JSON.parse(trimmedText);
      return TextFormat.JSON;
    } catch (e) {
      // Not valid JSON, continue detection
    }
  }

  const markdownRegex = /^(#+\s.*|[-*+]\s.*|`{3,}|>.*|\[.*\]\(.*\)|_{2,}.*_{2,}|~{2,}.*~{2,})$/m;
  if (markdownRegex.test(trimmedText)) {
    return TextFormat.MARKDOWN;
  }

  return TextFormat.PLAIN;
};


function App() {
  const [inputText, setInputText] = useState<string>('');
  const [outputText, setOutputText] = useState<string>('');
  const [detectedInputFormat, setDetectedInputFormat] = useState<TextFormat>(TextFormat.PLAIN);
  
  const [isInputVisible, setIsInputVisible] = useState<boolean>(true);
  const [isOutputVisible, setIsOutputVisible] = useState<boolean>(true);
  
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [targetConversion, setTargetConversion] = useState<'markdown' | 'json' | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDetectedInputFormat(detectFormat(inputText));
    }, 300);

    return () => {
      clearTimeout(handler);
    };
  }, [inputText]);

  const handleConvert = useCallback(async (targetFormat: 'markdown' | 'json') => {
    if (!inputText.trim()) {
      setError("入力テキストは空にできません。");
      return;
    }
    
    setIsLoading(true);
    setTargetConversion(targetFormat);
    setError(null);
    setOutputText('');

    try {
      let result;
      if (targetFormat === 'markdown') {
        result = await convertToMarkdown(inputText, detectedInputFormat);
      } else {
        result = await convertToJson(inputText, detectedInputFormat);
      }
      setOutputText(result);
    } catch (e) {
      const errorMessage = e instanceof Error ? e.message : '不明なエラーが発生しました';
      setError(errorMessage);
      setOutputText(`変換に失敗しました: ${errorMessage}`);
    } finally {
      setIsLoading(false);
      setTargetConversion(null);
    }
  }, [inputText, detectedInputFormat]);
  
  const canConvertToMarkdown = useMemo(() => detectedInputFormat !== TextFormat.MARKDOWN, [detectedInputFormat]);
  const canConvertToJson = useMemo(() => detectedInputFormat !== TextFormat.JSON, [detectedInputFormat]);


  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans p-4 sm:p-6 lg:p-8 flex flex-col">
      <div className="max-w-4xl mx-auto w-full flex flex-col flex-grow">
        <header className="text-center mb-6 shrink-0">
          <h1 className="text-4xl sm:text-5xl font-bold text-slate-800">
            テキスト変換ツール
          </h1>
          <p className="mt-3 text-lg text-slate-500">
            テキストをマークダウンやJSON形式に相互変換
          </p>
        </header>

        <main className="bg-white rounded-2xl shadow-lg p-6 sm:p-8 flex flex-col flex-grow">
            <div className="flex flex-col flex-1 min-h-0">
                <TextAreaWithControls
                  id="input-text"
                  label="入力テキスト"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  isInput={true}
                  isVisible={isInputVisible}
                  onToggleVisibility={() => setIsInputVisible(v => !v)}
                  placeholder="変換したいテキストを入力してください..."
                />
            </div>
          
            <div className="py-6 shrink-0">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <button 
                    onClick={() => handleConvert('markdown')}
                    disabled={!canConvertToMarkdown || isLoading}
                    className="flex items-center justify-center gap-2 w-full px-4 py-3 text-base font-semibold text-white bg-slate-700 rounded-lg shadow-sm hover:bg-slate-800 disabled:bg-slate-400 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white focus:ring-slate-500 transition-colors"
                  >
                    {isLoading && targetConversion === 'markdown' 
                      ? <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      : <CopyIcon className="w-5 h-5" />
                    }
                    <span>マークダウンに変換</span>
                  </button>
                   <button 
                    onClick={() => handleConvert('json')}
                    disabled={!canConvertToJson || isLoading}
                    className="flex items-center justify-center gap-2 w-full px-4 py-3 text-base font-semibold text-slate-700 bg-slate-100 rounded-lg shadow-sm hover:bg-slate-200 border border-slate-200 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white focus:ring-slate-400 transition-colors"
                  >
                     {isLoading && targetConversion === 'json' 
                      ? <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-slate-700"></div>
                      : <CodeBracketIcon className="w-5 h-5" />
                     }
                    <span>JSONに変換</span>
                  </button>
               </div>
               {error && <div className="text-center text-red-600 bg-red-100 p-3 rounded-md border border-red-200 mt-4">{error}</div>}
            </div>

            <div className="flex flex-col flex-1 min-h-0">
                <TextAreaWithControls
                  id="output-text"
                  label="出力テキスト"
                  value={outputText}
                  isInput={false}
                  isVisible={isOutputVisible}
                  onToggleVisibility={() => setIsOutputVisible(v => !v)}
                  isLoading={isLoading}
                  placeholder="変換結果がここに表示されます..."
                />
            </div>
        </main>
        
        <footer className="text-center mt-6 text-sm text-slate-500 shrink-0">
            <p>Powered by Google Gemini API</p>
        </footer>
      </div>
    </div>
  );
}

export default App;