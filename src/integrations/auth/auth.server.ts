// Created by the Lovable Auth integration. Edit to tune SDK options; it is
// only re-created when deleted.
import { createAuthServer, type AuthServer } from "@lovable.dev/lovable-auth-js/server";

import { AUTH_SETUP } from "@/integrations/auth/setup";

let instance: AuthServer | null = null;

export function getAuth(): AuthServer {
  if (!instance) {
    instance = createAuthServer({
      setup: AUTH_SETUP,
      trustRequestOrigin: true,
      errorURL: "/",
      hooks: {
        session: {
          create: {
            before: async ({ user }) => {
              if (!user.email) return;
              const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
              const { data: invitation, error } = await supabaseAdmin.from('role_invitations').select('id, role').eq('email', user.email.toLowerCase()).is('used_at', null).maybeSingle();
              if (error) throw new Error('Admin taklifini tekshirib bo‘lmadi');
              if (!invitation) return;
              const { error: grantError } = await supabaseAdmin.from('user_roles').upsert({ user_id: user.id, role: invitation.role }, { onConflict: 'user_id,role' });
              if (grantError) throw new Error('Admin huquqini berib bo‘lmadi');
              const { error: usedError } = await supabaseAdmin.from('role_invitations').update({ used_at: new Date().toISOString() }).eq('id', invitation.id).is('used_at', null);
              if (usedError) throw new Error('Admin taklifini saqlab bo‘lmadi');
            },
          },
        },
      },
    });
  }
  return instance;
}
