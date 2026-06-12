export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <a
        href="/api/auth/spotify/login"
        className="rounded bg-green-500 px-6 py-3 font-semibold text-white"
      >
        Login with Spotify
      </a>
    </div>
  )
}
