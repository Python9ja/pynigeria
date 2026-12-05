'use client';

import React, { createContext, useContext, useState } from 'react';

// ---------- demo data (mirrors the HTML demo file) ----------
const community = {
  msgs: 48230,
  members: 612,
  media: 9120,
  day: '14 March',
  dayN: 1204,
  month: 'March',
  topTopic: 'Django',
  topTopicCount: 2140,
  topTopicMore: ['FastAPI', 'AI', 'React'],
  topMembers: [
    ['Chidi', 2410],
    ['Adaora', 1980],
    ['Tunde', 1890],
    ['Zainab', 1390],
    ['Emeka', 1210],
  ],
};

const members = [
  {
    key: 'ada',
    name: 'Ada',
    n: 412,
    days: 87,
    months: 9,
    streak: 12,
    hour: 23,
    wd: 'Tuesday',
    monthly: [21, 0, 96, 44, 0, 52, 38, 0, 61, 47, 33, 20],
    voice: [
      ['Media shared', 40],
      ['Messages of 40+ words', 31],
      ['Messages with a question mark', 25],
      ['Messages with a link', 14],
    ],
    verb: 'shared media',
    id: 'Explainer',
    id2: 'Resource Curator',
    ev: [
      [31, 'Messages of 40+ words'],
      [14, 'Messages with a link'],
      [9, 'Months active'],
    ],
    stand: 'Top 17%',
    mate: 'Chidi',
    exch: 64,
    tl: [
      ['3 Jan', 'Your first message of the year'],
      ['14 Mar', 'Featured as Developer of the Week'],
      ['22 Aug', 'Joined the Django workshop'],
    ],
  },
  {
    key: 'tunde',
    name: 'Tunde',
    n: 1890,
    days: 241,
    months: 12,
    streak: 31,
    hour: 2,
    wd: 'Saturday',
    monthly: [120, 140, 210, 160, 150, 170, 130, 110, 160, 190, 180, 170],
    voice: [
      ['Messages with code', 210],
      ['Messages of 40+ words', 150],
      ['Messages with a link', 96],
      ['Media shared', 64],
    ],
    verb: 'shared code',
    id: 'Builder',
    id2: null,
    ev: [
      [210, 'Messages with code'],
      [96, 'Messages with a link'],
      [12, 'Months active'],
    ],
    stand: 'Top 1%',
    mate: 'Adaora',
    exch: 212,
    tl: [
      ['9 Jan', 'Your first message of the year'],
      ['2 Jun', 'Featured as Developer of the Week'],
      ['10 Oct', 'Shared a project in Show and tell'],
    ],
  },
  {
    key: 'kemi',
    name: 'Kemi',
    n: 14,
    days: 6,
    months: 2,
    streak: null,
    hour: null,
    wd: null,
    monthly: [0, 0, 0, 0, 0, 0, 0, 0, 0, 6, 8, 0],
    voice: [['Messages with a link', 3]],
    verb: 'shared links',
    id: 'Steady Presence',
    id2: null,
    ev: [
      [2, 'Months active'],
      [6, 'Days with a message'],
    ],
    stand: null,
    mate: null,
    exch: 0,
    tl: [['21 Oct', 'Your first message of the year']],
  },
];

// ---------- context ----------
const WrappedContext = createContext(null);

export function WrappedProvider({ children }) {
  const [memberKey, setMemberKey] = useState(members[0].key);
  const currentMember = members.find((m) => m.key === memberKey) || members[0];

  return (
    <WrappedContext.Provider
      value={{ community, members, currentMember, setMemberKey }}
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
