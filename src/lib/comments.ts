import { useCallback, useEffect, useState } from 'react';

import type { PersonId } from '@/data/hallola';
import { supabase } from '@/lib/supabase';

/**
 * Comments on Discover posts, stored in Supabase (table `comments`, see
 * supabase/migrations/20261209000000_comments.sql). Anyone signed in can read them; you can post
 * as yourself and delete your own.
 */
export type PostComment = {
  id: string;
  name: string;
  /** One of the app's sample people, for the sample comments. */
  person?: PersonId;
  body: string;
  /** "just now", "5m", "3h", "2d", or a date. */
  when: string;
  /** Yours, so you can delete it. */
  mine?: boolean;
};

type Row = { id: string; user_id: string; author_name: string; body: string; created_at: string };

export type CommentsState = {
  comments: PostComment[];
  loading: boolean;
  signedIn: boolean | null;
  /** The comments table hasn't been created in Supabase yet. */
  notSetUp: boolean;
  problem?: string;
  posting: boolean;
  post: (body: string, name: string) => Promise<boolean>;
  remove: (id: string) => Promise<void>;
};

/** How long ago, short: "just now", "5m", "3h", "2d", then the date. */
export function ago(iso: string, now = Date.now()) {
  const mins = Math.floor((now - new Date(iso).getTime()) / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d`;
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

const isMissingTable = (error: { code?: string; message?: string }) =>
  error.code === '42P01' || error.code === 'PGRST205' || /could not find the table/i.test(error.message ?? '');

/** The real comments on one post, oldest first, with posting and deleting. */
export function useComments(postId: string): CommentsState {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null | undefined>(undefined);
  const [notSetUp, setNotSetUp] = useState(false);
  const [problem, setProblem] = useState<string | undefined>();
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    let live = true;
    (async () => {
      const { data } = await supabase.auth.getSession();
      if (!live) return;
      setUserId(data.session?.user.id ?? null);
      if (!data.session) return setLoading(false);
      const { data: found, error } = await supabase
        .from('comments')
        .select('id, user_id, author_name, body, created_at')
        .eq('post_id', postId)
        .order('created_at', { ascending: true });
      if (!live) return;
      setLoading(false);
      if (error) {
        if (isMissingTable(error)) setNotSetUp(true);
        else setProblem('Comments didn’t load. Check your connection and try again.');
        return;
      }
      setRows(found ?? []);
    })();
    return () => {
      live = false;
    };
  }, [postId]);

  const post = useCallback(
    async (body: string, name: string) => {
      const text = body.trim();
      if (!text) return false;
      setProblem(undefined);
      setPosting(true);
      const { data, error } = await supabase
        .from('comments')
        .insert({ post_id: postId, author_name: name.slice(0, 80), body: text.slice(0, 1000) })
        .select('id, user_id, author_name, body, created_at')
        .single();
      setPosting(false);
      if (error || !data) {
        if (error && isMissingTable(error)) setNotSetUp(true);
        else setProblem('Your comment didn’t post. Try again.');
        return false;
      }
      setRows((r) => [...r, data]);
      return true;
    },
    [postId],
  );

  const remove = useCallback(async (id: string) => {
    setProblem(undefined);
    const { error } = await supabase.from('comments').delete().eq('id', id);
    if (error) return setProblem('That comment didn’t delete. Try again.');
    setRows((r) => r.filter((c) => c.id !== id));
  }, []);

  return {
    comments: rows.map((r) => ({ id: r.id, name: r.author_name, body: r.body, when: ago(r.created_at), mine: r.user_id === userId })),
    loading,
    signedIn: userId === undefined ? null : !!userId,
    notSetUp,
    problem,
    posting,
    post,
    remove,
  };
}
