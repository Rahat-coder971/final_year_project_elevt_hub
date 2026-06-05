import React, { useState } from 'react';
import { FaRobot, FaCalendarAlt, FaStar, FaChevronDown, FaChevronUp, FaAward, FaRegCommentDots } from 'react-icons/fa';

export default function PracticeInterviewHistory({ interviews = [] }) {
  const [expandedId, setExpandedId] = useState(null);

  const toggleExpand = (id) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const getScoreColor = (score) => {
    if (score >= 70) return 'text-green-600 bg-green-50 border-green-200';
    if (score >= 50) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    return 'text-red-600 bg-red-50 border-red-200';
  };

  const getStatusBadge = (status) => {
    if (status === 'Passed') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-green-100 text-green-800 border border-green-200">
          Passed
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-200">
        Needs Retake
      </span>
    );
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="p-6 border-b border-gray-100 flex items-center justify-between">
        <h3 className="font-bold text-gray-800 flex items-center gap-2 text-lg">
          <FaRobot className="text-indigo-500 text-xl" /> 🤖 AI Practice Interview History
        </h3>
        <span className="text-xs bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full font-bold">
          {interviews.length} Sessions Conducted
        </span>
      </div>

      <div className="divide-y divide-gray-100">
        {interviews.length > 0 ? (
          interviews.map((interview) => {
            const isExpanded = expandedId === interview._id;
            const evalData = interview.evaluation || {};
            
            return (
              <div key={interview._id} className="transition-colors hover:bg-slate-50/30">
                {/* Header Row */}
                <div 
                  className="p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 cursor-pointer"
                  onClick={() => toggleExpand(interview._id)}
                >
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-bold text-gray-800 flex items-center gap-1">
                        <FaCalendarAlt className="text-gray-400" />
                        {new Date(interview.createdAt).toLocaleDateString([], { dateStyle: 'medium' })}
                      </span>
                      {getStatusBadge(evalData.status)}
                    </div>
                    
                    {/* Topics Tag List */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {interview.completedTopics?.map((topic, idx) => (
                        <span key={idx} className="bg-gray-100 text-gray-600 border border-gray-200 px-2 py-0.5 rounded-md text-[10px] font-medium">
                          {topic}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Right Score Info */}
                  <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                    <div className={`px-4 py-2 rounded-xl border flex items-center gap-1.5 font-extrabold text-sm ${getScoreColor(evalData.finalScore)}`}>
                      <FaAward /> {evalData.finalScore}%
                    </div>
                    <button className="text-gray-400 hover:text-indigo-600 transition-colors p-1">
                      {isExpanded ? <FaChevronUp size={18} /> : <FaChevronDown size={18} />}
                    </button>
                  </div>
                </div>

                {/* Expanded Details */}
                {isExpanded && (
                  <div className="px-5 pb-5 pt-1 border-t border-dashed border-gray-100 bg-indigo-50/10 animate-fade-in-up">
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-5 pt-3">
                      {/* Metric Scores */}
                      <div className="md:col-span-4 bg-white p-4 rounded-xl border border-gray-100 shadow-sm space-y-3">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1.5">
                          <FaStar className="text-indigo-400" /> Scores breakdown
                        </h4>
                        
                        <div className="space-y-2.5 pt-1">
                          <div>
                            <div className="flex justify-between text-xs font-bold text-gray-600 mb-1">
                              <span>Technical Accuracy</span>
                              <span>{evalData.technicalAccuracy}%</span>
                            </div>
                            <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
                              <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${evalData.technicalAccuracy}%` }} />
                            </div>
                          </div>

                          <div>
                            <div className="flex justify-between text-xs font-bold text-gray-600 mb-1">
                              <span>Communication Style</span>
                              <span>{evalData.communicationScore}%</span>
                            </div>
                            <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
                              <div className="bg-indigo-500 h-full rounded-full" style={{ width: `${evalData.communicationScore}%` }} />
                            </div>
                          </div>

                          <div>
                            <div className="flex justify-between text-xs font-bold text-gray-600 mb-1">
                              <span>Context Relevance</span>
                              <span>{evalData.contextRelevance}%</span>
                            </div>
                            <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
                              <div className="bg-amber-500 h-full rounded-full" style={{ width: `${evalData.contextRelevance}%` }} />
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Coach Insight */}
                      <div className="md:col-span-8 bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex flex-col justify-between">
                        <div>
                          <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1.5 mb-2">
                            <FaRegCommentDots className="text-purple-400" /> AI Coach Advice
                          </h4>
                          <p className="text-sm text-gray-600 leading-relaxed italic">
                            "{evalData.aiCoachAdvice || 'Keep practicing to master your skills.'}"
                          </p>
                        </div>

                        {/* Summary of Strengths and Weaknesses */}
                        <div className="grid grid-cols-2 gap-4 mt-4 pt-3 border-t border-gray-100 text-xs">
                          <div>
                            <span className="font-bold text-green-600">✨ Strengths</span>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {evalData.strengths?.slice(0, 3).map((s, idx) => (
                                <span key={idx} className="bg-green-50 text-green-700 px-2 py-0.5 rounded font-semibold">{s}</span>
                              ))}
                              {(!evalData.strengths || evalData.strengths.length === 0) && <span className="text-gray-400">None logged</span>}
                            </div>
                          </div>
                          <div>
                            <span className="font-bold text-red-500">🎯 Weaknesses</span>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {evalData.weakConcepts?.slice(0, 3).map((w, idx) => (
                                <span key={idx} className="bg-red-50 text-red-700 px-2 py-0.5 rounded font-semibold">{w}</span>
                              ))}
                              {(!evalData.weakConcepts || evalData.weakConcepts.length === 0) && <span className="text-gray-400">None logged</span>}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        ) : (
          <div className="p-10 text-center text-gray-400 italic">
            No AI Practice Interviews completed yet. Head to **AI Tools** to schedule your first session!
          </div>
        )}
      </div>
    </div>
  );
}
