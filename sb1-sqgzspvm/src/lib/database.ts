import { supabase } from './supabase';
import type {
  Profile,
  ForumPost,
  ForumComment,
  Message,
  Conversation,
  Event,
  Club,
  Expense,
  Complaint,
  TimetableEntry,
  Reminder,
  Quiz,
  SeniorStory
} from './supabase';

export const profileService = {
  async getProfile(userId: string) {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  async getAllProfiles() {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  },

  async searchProfiles(searchTerm: string) {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .or(`name.ilike.%${searchTerm}%,email.ilike.%${searchTerm}%,branch.ilike.%${searchTerm}%`);

    if (error) throw error;
    return data;
  }
};

export const forumService = {
  async getPosts(category?: string) {
    let query = supabase
      .from('forum_posts')
      .select('*, profiles(*)')
      .order('created_at', { ascending: false });

    if (category) {
      query = query.eq('category', category);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data;
  },

  async createPost(post: { title?: string; content: string; category: string; tags?: string[] }) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('forum_posts')
      .insert([{ ...post, user_id: user.id }])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async getComments(postId: string) {
    const { data, error } = await supabase
      .from('forum_comments')
      .select('*, profiles(*)')
      .eq('post_id', postId)
      .order('created_at', { ascending: true });

    if (error) throw error;
    return data;
  },

  async createComment(postId: string, content: string) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('forum_comments')
      .insert([{ post_id: postId, content, user_id: user.id }])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async votePost(postId: string, voteType: 'up' | 'down') {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data: existingVote } = await supabase
      .from('forum_votes')
      .select('*')
      .eq('post_id', postId)
      .eq('user_id', user.id)
      .maybeSingle();

    if (existingVote) {
      if (existingVote.vote_type === voteType) {
        await supabase.from('forum_votes').delete().eq('id', existingVote.id);
        return null;
      } else {
        await supabase
          .from('forum_votes')
          .update({ vote_type: voteType })
          .eq('id', existingVote.id);
      }
    } else {
      await supabase
        .from('forum_votes')
        .insert([{ post_id: postId, user_id: user.id, vote_type: voteType }]);
    }

    await supabase.rpc('update_post_votes', { post_id: postId });
  }
};

export const messageService = {
  async getConversations() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('conversations')
      .select('*')
      .or(`participant_one.eq.${user.id},participant_two.eq.${user.id}`)
      .order('updated_at', { ascending: false });

    if (error) throw error;
    return data;
  },

  async getMessages(conversationId: string) {
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true });

    if (error) throw error;
    return data;
  },

  async sendMessage(conversationId: string, content: string) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('messages')
      .insert([{ conversation_id: conversationId, sender_id: user.id, content }])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async createConversation(otherUserId: string) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const [participantOne, participantTwo] = [user.id, otherUserId].sort();

    const { data, error } = await supabase
      .from('conversations')
      .insert([{ participant_one: participantOne, participant_two: participantTwo }])
      .select()
      .single();

    if (error) throw error;
    return data;
  }
};

export const eventService = {
  async getEvents() {
    const { data, error } = await supabase
      .from('events')
      .select('*')
      .order('start_time', { ascending: true });

    if (error) throw error;
    return data;
  },

  async createEvent(event: Omit<Event, 'id' | 'created_by' | 'created_at'>) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('events')
      .insert([{ ...event, created_by: user.id }])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async rsvpToEvent(eventId: string, status: string) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('event_attendees')
      .upsert([{ event_id: eventId, user_id: user.id, status }])
      .select()
      .single();

    if (error) throw error;
    return data;
  }
};

export const clubService = {
  async getClubs() {
    const { data, error } = await supabase
      .from('clubs')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  },

  async createClub(club: Omit<Club, 'id' | 'created_by' | 'created_at'>) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('clubs')
      .insert([{ ...club, created_by: user.id }])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async joinClub(clubId: string) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('club_members')
      .insert([{ club_id: clubId, user_id: user.id }])
      .select()
      .single();

    if (error) throw error;
    return data;
  }
};

export const expenseService = {
  async getExpenses() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('expenses')
      .select('*')
      .eq('user_id', user.id)
      .order('date', { ascending: false });

    if (error) throw error;
    return data;
  },

  async createExpense(expense: Omit<Expense, 'id' | 'user_id' | 'created_at'>) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('expenses')
      .insert([{ ...expense, user_id: user.id }])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async deleteExpense(expenseId: string) {
    const { error } = await supabase
      .from('expenses')
      .delete()
      .eq('id', expenseId);

    if (error) throw error;
  }
};

export const complaintService = {
  async getComplaints() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('complaints')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  },

  async createComplaint(complaint: Omit<Complaint, 'id' | 'user_id' | 'created_at' | 'updated_at'>) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('complaints')
      .insert([{ ...complaint, user_id: user.id }])
      .select()
      .single();

    if (error) throw error;
    return data;
  }
};

export const timetableService = {
  async getEntries() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('timetable_entries')
      .select('*')
      .eq('user_id', user.id)
      .order('day_of_week', { ascending: true })
      .order('start_time', { ascending: true });

    if (error) throw error;
    return data;
  },

  async createEntry(entry: Omit<TimetableEntry, 'id' | 'user_id' | 'created_at'>) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('timetable_entries')
      .insert([{ ...entry, user_id: user.id }])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async deleteEntry(entryId: string) {
    const { error } = await supabase
      .from('timetable_entries')
      .delete()
      .eq('id', entryId);

    if (error) throw error;
  }
};

export const reminderService = {
  async getReminders() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('reminders')
      .select('*')
      .eq('user_id', user.id)
      .order('due_date', { ascending: true });

    if (error) throw error;
    return data;
  },

  async createReminder(reminder: Omit<Reminder, 'id' | 'user_id' | 'created_at'>) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('reminders')
      .insert([{ ...reminder, user_id: user.id }])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async updateReminder(reminderId: string, updates: Partial<Reminder>) {
    const { data, error } = await supabase
      .from('reminders')
      .update(updates)
      .eq('id', reminderId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async deleteReminder(reminderId: string) {
    const { error } = await supabase
      .from('reminders')
      .delete()
      .eq('id', reminderId);

    if (error) throw error;
  }
};

export const storyService = {
  async getStories() {
    const { data, error } = await supabase
      .from('senior_stories')
      .select('*, profiles(*)')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  },

  async createStory(story: Omit<SeniorStory, 'id' | 'author_id' | 'likes' | 'created_at'>) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('senior_stories')
      .insert([{ ...story, author_id: user.id }])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async likeStory(storyId: string) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data: existingLike } = await supabase
      .from('story_likes')
      .select('*')
      .eq('story_id', storyId)
      .eq('user_id', user.id)
      .maybeSingle();

    if (existingLike) {
      await supabase.from('story_likes').delete().eq('id', existingLike.id);
    } else {
      await supabase
        .from('story_likes')
        .insert([{ story_id: storyId, user_id: user.id }]);
    }
  }
};

export const quizService = {
  async getQuizzes() {
    const { data, error } = await supabase
      .from('quizzes')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  },

  async submitQuizAttempt(quizId: string, score: number, answers: any) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('quiz_attempts')
      .insert([{ quiz_id: quizId, user_id: user.id, score, answers }])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async getMyAttempts() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('quiz_attempts')
      .select('*, quizzes(*)')
      .eq('user_id', user.id)
      .order('completed_at', { ascending: false });

    if (error) throw error;
    return data;
  }
};
