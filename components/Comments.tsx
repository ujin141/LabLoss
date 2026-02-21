'use client';

import { createClient } from '@/lib/supabase/client';
import { useState, useEffect } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { User as UserIcon } from 'lucide-react';
import { User } from '@supabase/supabase-js';
import Card from '@/components/ui/Card';
import Textarea from '@/components/ui/Textarea';
import Button from '@/components/ui/Button';
import { t } from '@/lib/i18n';
import { useClientLocale } from '@/lib/i18n-client';

interface Comment {
  id: string;
  content: string;
  created_at: string;
  profiles: {
    username: string;
    avatar_url: string | null;
  };
}

export default function Comments({ logId, initialUser }: { logId: string, initialUser: User | null }) {
  const locale = useClientLocale();
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(false);
  const supabase = createClient();
  const [user, setUser] = useState(initialUser);

  useEffect(() => {
    fetchComments();
    
    // Subscribe to new comments
    const channel = supabase
      .channel('realtime comments')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'comments', filter: `log_id=eq.${logId}` }, (payload) => {
        fetchComments(); // Re-fetch to get profile data easily
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [logId]);

  const fetchComments = async () => {
    const { data } = await supabase
      .from('comments')
      .select('*, profiles(username, avatar_url)')
      .eq('log_id', logId)
      .order('created_at', { ascending: true });
    
    if (data) setComments(data as any);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !user) return;
    setLoading(true);

    const { error } = await supabase.from('comments').insert({
      log_id: logId,
      user_id: user.id,
      content: newComment,
    });

    if (!error) {
      setNewComment('');
    }
    setLoading(false);
  };

  return (
    <div className="mt-8">
      <h3 className="text-lg font-medium text-text">{t(locale, '댓글', 'Comments')} ({comments.length})</h3>
      
      <div className="mt-4 space-y-4">
        {comments.map((comment) => (
          <div key={comment.id} className="flex space-x-3">
            <div className="flex-shrink-0">
               {comment.profiles?.avatar_url ? (
                  <img className="h-8 w-8 rounded-full" src={comment.profiles.avatar_url} alt="" />
                ) : (
                  <UserIcon className="h-8 w-8 rounded-full bg-panel p-1 text-muted" />
                )}
            </div>
            <div className="flex-1 rounded-lg border border-border bg-panel p-3">
              <div className="flex justify-between items-center mb-1">
                <span className="text-sm font-medium text-text">{comment.profiles?.username || t(locale, '알 수 없음', 'Unknown')}</span>
                <span className="text-xs text-muted">{formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}</span>
              </div>
              <p className="text-sm text-text">{comment.content}</p>
            </div>
          </div>
        ))}
      </div>

      {user ? (
        <Card className="mt-6 border-border bg-panel2">
          <form onSubmit={handleSubmit}>
            <Textarea
              rows={3}
              placeholder={t(locale, '댓글을 입력하세요...', 'Add a comment...')}
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
            />
            <div className="mt-2 flex justify-end">
              <Button
              type="submit"
              disabled={loading || !newComment.trim()}
              >
                {t(locale, '댓글 등록', 'Post Comment')}
              </Button>
            </div>
          </form>
        </Card>
      ) : (
        <p className="mt-6 text-sm text-muted">{t(locale, '댓글을 작성하려면 로그인하세요.', 'Log in to comment.')}</p>
      )}
    </div>
  );
}
