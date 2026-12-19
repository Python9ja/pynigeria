'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { fetchGlobalData, fetchMemberData } from '@/lib/wrapped-api';
import { mapMemberData, mapGlobalData } from '@/lib/wrapped-mapper';

// ---------- empty placeholders (real data loads after phone entry) ----------
const EMPTY_COMMUNITY = {
  msgs: 0,
  members: 0,
  media: 0,
  day: '',
  dayN: 0,
  month: '',
  topTopic: null,
  topTopicCount: null,
  topTopicMore: [],
  topMembers: [],
  links: 0,
  githubLinks: 0,
  edited: 0,
  activeDays: 0,
  peakHour: null,
  peakHourLabel: null,
  loudestMonthInfo: null,
  loudestDayInfo: null,
  monthlySeries: [],
  explosions: [],
  firstMessage2026: null,
  groupNames: [],
  cultural: { topEmojis: [], topSlang: [], topDomains: [], aiModels: [] },
  hallOfFame: [],
  top10: [],
};

const EMPTY_MEMBER = {
  key: 'member',
  name: '',
  n: 0,
  days: 0,
  months: 0,
  streak: null,
  hour: null,
  wd: null,
  monthly: Array(12).fill(0),
  voice: [],
  verb: '',
  id: 'Silent Observer',
  id2: null,
  ev: [],
  stand: null,
  mate: null,
  exch: 0,
  tl: [],
  topTopic: null,
  discussionStyle: null,
  helpfulness: null,
  curiosity: null,
  circle: [],
  firstMessage: null,
  lastMessage: null,
  comeback: null,
  biggestDiscussion: null,
  mostSharedResource: null,
  projectMilestone: null,
  summary: null,
  isNamed: true,
  daySeries: [],
  tagline: null,
  reasons: [],
  rank: null,
  totalMembers: null,
  percentileLabel: null,
  inTop10: false,
  nightOwl: null,
  earlyBird: null,
  linksShared: 0,
  githubLinks: 0,
  mediaShared: 0,
  editedMessages: 0,
  chatRevivals: 0,
  busiestMonth: null,
  mateInfo: null,
  top3Full: [],
  quiz: null,
  standoutMoments: [],
  notFound: false,
  flexStats: null,
};

// ---------- context ----------
const WrappedContext = createContext(null);

export function WrappedProvider({ children }) {
  const [communityState, setCommunityState] = useState(EMPTY_COMMUNITY);
  const [membersState, setMembersState] = useState([EMPTY_MEMBER]);
  const [memberKey, setMemberKey] = useState(EMPTY_MEMBER.key);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(null);

  const currentMember = membersState.find((m) => m.key === memberKey) || membersState[0];

  useEffect(() => {
    const loadReal = async () => {
      let hash = sessionStorage.getItem('wrapped_hash');
      try {
        const params = new URLSearchParams(window.location.search);
        if (params.get('demo') === '1') {
          hash = 'demo';
          sessionStorage.setItem('wrapped_hash', 'demo');
        }
      } catch {
        /* ignore */
      }
      if (!hash) {
        // No phone entered — story page redirects to /wrapp/phone
        setReady(true);
        return;
      }
      try {
        setError(null);
        const [g, memberRaw] = await Promise.all([
          fetchGlobalData(),
          fetchMemberData(hash),
        ]);
        setCommunityState(mapGlobalData(g));
        if (memberRaw) {
          const member = mapMemberData(memberRaw);
          setMembersState([member]);
          setMemberKey(member.key);
        } else {
          // 404 = Silent Observer fallback (per DATA_SCHEMA)
          const tagline = g && g.lurker_fallback ? g.lurker_fallback.tagline : null;
          const member = { ...EMPTY_MEMBER, key: 'lurker', notFound: true, summary: tagline, reasons: (g && g.lurker_fallback && Array.isArray(g.lurker_fallback.reasons)) ? g.lurker_fallback.reasons : [] };
          setMembersState([member]);
          setMemberKey(member.key);
        }
      } catch (err) {
        console.error('wrapped load failed', err);
        setError(String(err));
        setMembersState([EMPTY_MEMBER]);
        setMemberKey(EMPTY_MEMBER.key);
      } finally {
        setReady(true);
      }
    };
    loadReal();
  }, []);

  return (
    <WrappedContext.Provider
      value={{ community: communityState, members: membersState, currentMember, setMemberKey, ready, error }}
    >
      {children}
    </WrappedContext.Provider>
  );
}

export function useWrapped() {
  const ctx = useContext(WrappedContext);
  if (!ctx) throw new Error('useWrapped must be used within WrappedProvider');
  return ctx;
}
