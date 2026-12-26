'use client';

import React from 'react';
import { GitCommit, Layers, ArrowDown } from 'lucide-react';

interface SyntacticToken {
  word: string;
  role: string;
  roleTr: string;
  analysis: {
    root?: string;
    morphemes?: Array<{ type: string; morpheme?: string; form?: string; gloss?: string }>;
    nounCase?: { case?: string; suffix?: string };
    possessive?: { prefix?: string };
  };
}

interface SyntaxTreeProps {
  sentence: string;
  structurePattern: string;
  tokens: SyntacticToken[];
}

export function SyntaxTree({ sentence, structurePattern, tokens }: SyntaxTreeProps) {
  if (!tokens || tokens.length === 0) return null;

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'subject_ergative':
        return 'bg-emerald-50 text-emerald-800 border-emerald-300 dark:bg-emerald-950/80 dark:text-emerald-300 dark:border-emerald-500/50';
      case 'direct_object':
      case 'subject_nominative':
        return 'bg-cyan-50 text-cyan-800 border-cyan-300 dark:bg-cyan-950/80 dark:text-cyan-300 dark:border-cyan-500/50';
      case 'predicate_verb':
        return 'bg-purple-50 text-purple-800 border-purple-300 dark:bg-purple-950/80 dark:text-purple-300 dark:border-purple-500/50';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';
    }
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'subject_ergative': return 'NP (ERG_SUBJ)';
      case 'direct_object': return 'NP (OBJ)';
      case 'subject_nominative': return 'NP (NOM_SUBJ)';
      case 'predicate_verb': return 'VP (VERB)';
      default: return 'PHRASE';
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-6 space-y-6 shadow-sm">
      <div className="flex flex-wrap justify-between items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-200">
          <Layers className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span>Görsel Sentaks ve Morfoloji Ağacı (Syntax Tree)</span>
        </div>
        <span className="text-xs font-mono bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/30 px-3 py-1 rounded-full font-semibold">
          {structurePattern}
        </span>
      </div>

      {/* Tree Container */}
      <div className="flex flex-col items-center space-y-6 py-4 overflow-x-auto">

        {/* Root Node: S (Sentence) */}
        <div className="flex flex-col items-center">
          <div className="bg-gradient-to-r from-emerald-600 to-cyan-600 text-white font-black px-6 py-2 rounded-xl text-lg shadow-md tracking-wider">
            S (CÜMLE)
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-400 font-mono mt-1">&ldquo;{sentence}&rdquo;</div>
          <div className="w-0.5 h-6 bg-slate-300 dark:bg-slate-700 my-1"></div>
        </div>

        {/* Branch Level: Syntactic Nodes */}
        <div className="flex justify-center items-start gap-4 md:gap-8 flex-wrap w-full">
          {tokens.map((token, idx) => {
            const roleNode = getRoleLabel(token.role);
            const badgeColor = getRoleBadgeColor(token.role);
            const rootWord = token.analysis?.root || token.word;

            return (
              <div key={idx} className="flex flex-col items-center min-w-[160px] flex-1 max-w-[240px]">

                {/* Connector line */}
                <div className="w-full flex flex-col items-center">
                  <div className="w-0.5 h-4 bg-slate-300 dark:bg-slate-700"></div>
                  <div className={`px-4 py-1.5 rounded-lg border text-xs font-mono font-bold shadow-sm ${badgeColor}`}>
                    {roleNode}
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-400 font-medium mt-1">{token.roleTr}</div>
                  <ArrowDown className="w-3 h-3 text-slate-400 dark:text-slate-600 my-1" />
                </div>

                {/* Leaf Node: Terminal Word & Morphemes */}
                <div className="w-full bg-slate-50 dark:bg-slate-950/90 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-center space-y-2">
                  <div className="text-lg font-bold text-slate-900 dark:text-white tracking-wide">{token.word}</div>

                  <div className="pt-2 border-t border-slate-200 dark:border-slate-800/80 flex flex-wrap justify-center gap-1">
                    <span className="text-[10px] bg-cyan-50 text-cyan-800 border border-cyan-200 dark:bg-cyan-950 dark:text-cyan-300 dark:border-cyan-500/30 px-2 py-0.5 rounded font-mono font-bold">
                      Kök: {rootWord}
                    </span>
                  </div>
                </div>

              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
}