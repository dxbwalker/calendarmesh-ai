import { signIn, getProviders } from 'next-auth/react';
import { GetServerSideProps } from 'next';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface Props {
  providers: Awaited<ReturnType<typeof getProviders>>;
}

export default function SignIn({ providers }: Props) {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="text-4xl mb-2">📅</div>
          <CardTitle>Sign in to CalendarMesh AI</CardTitle>
          <CardDescription>
            Connect your calendars and protect your time
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {providers &&
            Object.values(providers).map(provider => (
              <Button
                key={provider.id}
                variant="outline"
                className="w-full"
                onClick={() => signIn(provider.id, { callbackUrl: '/dashboard' })}
              >
                {provider.id === 'google' && '🔵 '}
                Sign in with {provider.name}
              </Button>
            ))}

          <p className="text-xs text-center text-muted-foreground pt-4">
            By signing in, you agree to our Terms of Service and Privacy Policy.
            <br />
            CalendarMesh AI only accesses calendar data you explicitly connect.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

export const getServerSideProps: GetServerSideProps = async () => {
  const providers = await getProviders();
  return { props: { providers: providers ?? {} } };
};
