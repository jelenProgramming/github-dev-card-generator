import { FolderGit2, Star, GitFork, Users } from 'lucide-react'

export default function StatGrid({ user, stars, forks, t }) {
  const stats = [
    { label: t.repos, value: user.public_repos, Icon: FolderGit2 },
    { label: t.stars, value: stars, Icon: Star },
    { label: t.forks, value: forks, Icon: GitFork },
    { label: t.followers, value: user.followers, Icon: Users },
  ]
  return (
    <div className="stats">
      {stats.map(({ label, value, Icon }) => (
        <div className="stat" key={label}>
          <Icon className="stat__ico" aria-hidden="true" />
          <div className="stat__value">{value.toLocaleString()}</div>
          <div className="stat__label">{label}</div>
        </div>
      ))}
    </div>
  )
}
