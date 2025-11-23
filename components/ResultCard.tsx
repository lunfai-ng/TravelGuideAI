
import React from 'react';
import { TravelResult, GroundingChunk, FontSize } from '../types';

interface ResultCardProps {
  data: TravelResult;
  title: string;
  fontSize: FontSize;
}

const ResultCard: React.FC<ResultCardProps> = ({ data, title, fontSize }) => {
  const webSources = data.groundingMetadata?.groundingChunks?.filter(
    (chunk: GroundingChunk) => chunk.web?.uri && chunk.web?.title
  );

  const mapSources = data.groundingMetadata?.groundingChunks?.filter(
    (chunk: GroundingChunk) => chunk.maps?.uri && chunk.maps?.title
  );

  // Map fontSize preference to CSS classes
  const getTextClass = (size: FontSize) => {
    switch (size) {
      case 'normal':
        return 'text-lg leading-relaxed'; 
      case 'large':
        return 'text-xl leading-loose'; 
      case 'extra':
        return 'text-2xl leading-[1.8]'; 
      default:
        return 'text-xl leading-loose';
    }
  };

  const textClass = getTextClass(fontSize);

  // Helper to format text: parse bold **text** and list items for React rendering
  const formatContent = (content: string, highlightColorClass: string) => {
    if (!content) return null;
    
    return content.split('\n').map((line, index) => {
      const trimmedLine = line.trim();
      if (trimmedLine.length === 0) {
        return <div key={index} className="h-4" />; // Spacer for empty lines
      }

      // Check for list items
      const isListItem = /^[•\-*]/.test(trimmedLine) || /^\d+\./.test(trimmedLine);
      
      // Parse **Bold** syntax
      const parts = line.split(/(\*\*.*?\*\*)/g);
      
      const renderedLine = parts.map((part, i) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          // Remove ** and style as a "Beautiful Header"
          const cleanText = part.slice(2, -2);
          return (
            <span key={i} className={`font-black text-[1.15em] ${highlightColorClass} drop-shadow-sm mx-1`}>
              {cleanText}
            </span>
          );
        }
        return <span key={i}>{part}</span>;
      });

      return (
        <div key={index} className={`mb-2 ${isListItem ? 'pl-6 relative' : ''}`}>
          {isListItem && (
            <span className={`absolute left-0 top-2 w-2 h-2 rounded-full ${highlightColorClass.replace('text-', 'bg-').replace('800', '400')}`} />
          )}
          {renderedLine}
        </div>
      );
    });
  };

  // Logic to generate and download Word Doc
  const handleDownloadDoc = () => {
    // Helper to convert markdown-like text to HTML for Word
    const formatToHtml = (text: string) => {
      if (!text) return '';
      const lines = text.split('\n');
      let html = '';
      let inList = false;

      lines.forEach(line => {
        const trimmed = line.trim();
        // Handle Bold
        // Replace **text** with <strong>text</strong>
        // Note: Word handles <strong> well.
        let content = line
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

        // Handle Lists
        // Detect bullet points or numbered lists
        if (/^[-•*]/.test(trimmed) || /^\d+\./.test(trimmed)) {
          if (!inList) {
            html += '<ul>';
            inList = true;
          }
          // Remove the bullet char for the HTML list item
          const cleanContent = content.replace(/^[-•*]\s*/, '').replace(/^\d+\.\s*/, '');
          html += `<li>${cleanContent}</li>`;
        } else {
          if (inList) {
            html += '</ul>';
            inList = false;
          }
          if (trimmed.length > 0) {
            html += `<p>${content}</p>`;
          }
        }
      });
      if (inList) html += '</ul>';
      return html;
    };

    const preHtml = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <meta charset="utf-8">
        <title>${title} 旅遊指南</title>
        <style>
          body { font-family: "Microsoft JhengHei", "Noto Sans TC", sans-serif; padding: 20px; color: #333; }
          h1 { color: #2563EB; font-size: 24pt; text-align: center; margin-bottom: 24px; font-weight: bold; }
          h2 { color: #ffffff; padding: 10px; font-size: 16pt; margin-top: 24px; margin-bottom: 12px; font-weight: bold; border-radius: 4px; }
          .section-transport { background-color: #2563EB; }
          .section-itinerary { background-color: #7C3AED; }
          .section-suggestions { background-color: #0D9488; }
          .section-notes { background-color: #D97706; }
          p { font-size: 12pt; line-height: 1.5; margin-bottom: 8px; }
          strong { color: #000; font-weight: 900; }
          ul { margin-left: 20px; margin-bottom: 10px; }
          li { margin-bottom: 5px; font-size: 12pt; }
          a { color: #2563EB; text-decoration: underline; }
          .footer { margin-top: 30px; font-size: 10pt; color: #666; text-align: center; border-top: 1px solid #ccc; padding-top: 10px; }
        </style>
      </head>
      <body>
        <h1>${title} 旅遊指南</h1>
        <p style="text-align: center; color: #666;">由 TravelGuide AI 自動生成</p>
    `;

    const contentHtml = `
      <h2 class="section-transport">✈️ 交通路線</h2>
      ${formatToHtml(data.content.transportation)}
      
      <h2 class="section-itinerary">📅 行程規劃</h2>
      ${formatToHtml(data.content.itinerary)}

      <h2 class="section-suggestions">✨ 專屬旅遊建議</h2>
      ${formatToHtml(data.content.suggestions)}

      <h2 class="section-notes">⚠️ 注意事項</h2>
      ${formatToHtml(data.content.notes)}
      
      <br />
      <hr />
      <h3>參考資料來源</h3>
      <ul>
        ${webSources?.map(s => `<li><a href="${s.web?.uri}">${s.web?.title}</a></li>`).join('') || ''}
        ${mapSources?.map(s => `<li><a href="${s.maps?.uri}">${s.maps?.title} (地圖)</a></li>`).join('') || ''}
      </ul>
      
      <div class="footer">
        <p>本文件由 TravelGuide AI 產生。資訊僅供參考，實際情況請以當地公告為準。</p>
      </div>
    `;

    const postHtml = `</body></html>`;
    const fullHtml = preHtml + contentHtml + postHtml;

    // Create Blob with BOM for UTF-8 support
    const blob = new Blob(['\ufeff', fullHtml], {
      type: 'application/msword'
    });
    
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${title}_旅遊指南.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const renderBlock = (blockTitle: string, content: string, themeColor: 'blue' | 'teal' | 'amber' | 'purple', icon: React.ReactNode) => {
    // Define theme-based classes
    let bgClass = '';
    let highlightTextClass = '';

    switch (themeColor) {
      case 'blue':
        bgClass = 'bg-blue-600';
        highlightTextClass = 'text-blue-800';
        break;
      case 'teal':
        bgClass = 'bg-teal-600';
        highlightTextClass = 'text-teal-800';
        break;
      case 'amber':
        bgClass = 'bg-amber-500';
        highlightTextClass = 'text-amber-800';
        break;
      case 'purple':
        bgClass = 'bg-purple-600';
        highlightTextClass = 'text-purple-800';
        break;
    }

    return (
      <div className="bg-white rounded-[2rem] shadow-xl overflow-hidden mb-10 border-2 border-slate-100 group hover:shadow-2xl transition-all duration-300">
        <div className={`${bgClass} px-10 py-8 relative overflow-hidden`}>
          {/* Decorative background elements */}
          <div className="absolute top-0 right-0 w-40 h-40 bg-white opacity-10 rounded-full -translate-y-1/2 translate-x-1/3 blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-black opacity-5 rounded-full translate-y-1/2 -translate-x-1/3 blur-2xl"></div>

          <h2 className="text-3xl md:text-4xl font-black text-white flex items-center tracking-wider drop-shadow-md relative z-10">
            <span className="filter drop-shadow-lg opacity-95 transform group-hover:scale-110 transition-transform duration-300">{icon}</span>
            <span className="ml-6 pt-1">{blockTitle}</span>
          </h2>
        </div>
        <div className="p-12">
          <div className={`text-slate-700 font-medium ${textClass}`}>
            {formatContent(content, highlightTextClass)}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full max-w-6xl mx-auto animate-fade-in-up pb-16">
      
      <div className="text-center mb-8 relative">
        <h1 className="text-5xl md:text-6xl font-black text-slate-800 mb-4 drop-shadow-sm tracking-tight inline-block relative">
          <span className="text-blue-600">{title}</span> 旅遊指南
        </h1>
        
        {/* Download Button */}
        <div className="flex justify-center mt-6">
          <button
            onClick={handleDownloadDoc}
            className="flex items-center space-x-2 bg-slate-800 hover:bg-slate-900 text-white px-6 py-3 rounded-xl font-bold transition-all shadow-md hover:shadow-lg transform hover:-translate-y-1"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            <span>下載 Word (.doc)</span>
          </button>
        </div>
      </div>

      {/* Map Visual Embed */}
      <div className="w-full h-[450px] rounded-[2.5rem] overflow-hidden shadow-lg mb-12 border-4 border-white ring-1 ring-slate-200 relative z-0 bg-slate-100">
        <iframe
          title={`Map of ${title}`}
          width="100%"
          height="100%"
          style={{ border: 0 }}
          loading="lazy"
          allowFullScreen
          referrerPolicy="no-referrer-when-downgrade"
          src={`https://www.google.com/maps?q=${encodeURIComponent(title)}&output=embed`}
          className="w-full h-full"
        ></iframe>
      </div>

      {/* 1. Transportation Block */}
      {renderBlock(
        "交通路線", 
        data.content.transportation, 
        "blue",
        <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      )}

       {/* 2. Itinerary Block (New) */}
       {renderBlock(
        "行程規劃",
        data.content.itinerary,
        "purple",
        <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      )}

      {/* 3. Suggestions Block */}
      {renderBlock(
        "專屬旅遊建議", 
        data.content.suggestions, 
        "teal",
        <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      )}

      {/* 4. Notes Block */}
      {renderBlock(
        "注意事項", 
        data.content.notes, 
        "amber",
        <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      )}

      {/* Sources Section */}
      {((webSources && webSources.length > 0) || (mapSources && mapSources.length > 0)) && (
        <div className="bg-slate-50 rounded-3xl p-8 mt-10 border border-slate-200">
          <h3 className="text-xl font-bold text-slate-500 uppercase tracking-wider mb-6">
            參考資料來源
          </h3>
          <div className="flex flex-wrap gap-4">
            {/* Web Sources */}
            {webSources?.map((source, index) => (
              <a
                key={`web-${index}`}
                href={source.web?.uri}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center px-5 py-3 rounded-full text-base font-bold bg-white text-blue-600 hover:bg-blue-50 hover:text-blue-700 transition-all border-2 border-slate-200 hover:border-blue-200 shadow-sm hover:shadow-md"
              >
                <span className="truncate max-w-[300px]">{source.web?.title}</span>
                <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </a>
            ))}

            {/* Map Sources */}
            {mapSources?.map((source, index) => (
               <a
                key={`map-${index}`}
                href={source.maps?.uri}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center px-5 py-3 rounded-full text-base font-bold bg-white text-green-600 hover:bg-green-50 hover:text-green-700 transition-all border-2 border-slate-200 hover:border-green-200 shadow-sm hover:shadow-md"
              >
                <span className="truncate max-w-[300px]">{source.maps?.title} (地圖)</span>
                <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ResultCard;
