import fs from 'node:fs'
process.chdir(import.meta.dirname)
const token=process.env.GITHUB_TOKEN
if(!token){console.log('No GITHUB_TOKEN. Keeping cached or sample data.');process.exit(0)}
const login=JSON.parse(fs.readFileSync('config.json')).username||process.env.GITHUB_REPOSITORY_OWNER
if(!login)throw Error('Set username in config.json')
let after=null,stats,stars=0,languages={}
do{
 const query=`query($login:String!,$after:String){user(login:$login){
 followers{totalCount}
 contributionsCollection{totalCommitContributions totalPullRequestContributions totalIssueContributions contributionCalendar{weeks{contributionDays{date contributionCount}}}}
 repositories(first:50,after:$after,privacy:PUBLIC,ownerAffiliations:[OWNER]){
 totalCount pageInfo{hasNextPage endCursor} nodes{stargazerCount languages(first:100,orderBy:{field:SIZE,direction:DESC}){edges{size node{name}}}}}}}`
 const r=await fetch('https://api.github.com/graphql',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({query,variables:{login,after}})})
 const {data,errors}=await r.json()
 if(!r.ok||errors||!data?.user)throw Error(JSON.stringify(errors||r.status))
 const {followers,contributionsCollection:c,repositories:p}=data.user
 stats??={login,followers:followers.totalCount,commits:c.totalCommitContributions,prs:c.totalPullRequestContributions,issues:c.totalIssueContributions,repos:p.totalCount,weeks:c.contributionCalendar.weeks.map(w=>w.contributionDays)}
 for(const repo of p.nodes){
 stars+=repo.stargazerCount
 for(const {size,node} of repo.languages.edges)languages[node.name]=(languages[node.name]||0)+size
 }
 after=p.pageInfo.hasNextPage?p.pageInfo.endCursor:null
}while(after)
fs.mkdirSync('data',{recursive:true})
fs.writeFileSync('data/github.json',JSON.stringify({...stats,stars,languages}))
