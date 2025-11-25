"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { Line, LineChart, CartesianGrid, XAxis, YAxis } from "recharts"

import {
  completeChallenge,
  createSocialPost,
  fetchDashboard,
  fetchSocialFeed,
  likeSocialPost,
  purchaseProduct,
  regenerateChallenges,
  refreshCompanies,
  uploadImage,
} from "@/lib/api"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

const chartConfig = {
  gasUsage: { label: "Gas usage (kWh)", color: "hsl(var(--chart-1))" },
  emissionEstimate: { label: "Emissions (kg CO₂e)", color: "hsl(var(--chart-2))" },
}

export default function DashboardPage() {
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [dashboard, setDashboard] = useState(null)
  const [socialPosts, setSocialPosts] = useState([])
  const [newPost, setNewPost] = useState("")
  const [selectedImage, setSelectedImage] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [actionMessage, setActionMessage] = useState("")
  const [postLoading, setPostLoading] = useState(false)

  const loadData = useCallback(
    async (userId) => {
      setLoading(true)
      setError("")
      try {
        const dash = await fetchDashboard(userId)
        setDashboard(dash)
        setUser(dash.user)
        if (typeof window !== "undefined") {
          window.localStorage.setItem("gfc_user", JSON.stringify(dash.user))
        }
        const social = await fetchSocialFeed(userId)
        setSocialPosts(social.posts || [])
      } catch (err) {
        // If user not found (404), clear stale session and redirect to signup
        if (err.message === "User not found" || err.message?.includes("not found")) {
          if (typeof window !== "undefined") {
            window.localStorage.removeItem("gfc_user")
          }
          router.push("/")
          return
        }
        setError(err.message)
      } finally {
        setLoading(false)
      }
    },
    [router]
  )

  useEffect(() => {
    const stored = typeof window !== "undefined" ? window.localStorage.getItem("gfc_user") : null
    if (!stored) {
      router.push("/")
      return
    }

    const parsed = JSON.parse(stored)
    if (!parsed?.id) {
      router.push("/")
      return
    }
    setUser(parsed)
    loadData(parsed.id)
  }, [router, loadData])

  const handleCompleteChallenge = async (challengeId) => {
    if (!user) return
    setActionMessage("")
    try {
      await completeChallenge(user.id, challengeId)
      await loadData(user.id)
      setActionMessage("Challenge completed!")
    } catch (err) {
      setActionMessage(err.message)
    }
  }

  const handleRegenerateChallenges = async () => {
    if (!user) return
    setActionMessage("")
    try {
      await regenerateChallenges(user.id)
      await loadData(user.id)
      setActionMessage("New challenges loaded")
    } catch (err) {
      setActionMessage(err.message)
    }
  }

  const handlePurchaseProduct = async (productId) => {
    if (!user) return
    setActionMessage("")
    try {
      await purchaseProduct(user.id, productId)
      await loadData(user.id)
      setActionMessage("Product marked as purchased")
    } catch (err) {
      setActionMessage(err.message)
    }
  }

  const handleRefreshPlans = async () => {
    if (!user) return
    setActionMessage("")
    try {
      await refreshCompanies(user.id)
      await loadData(user.id)
      setActionMessage("Plans refreshed")
    } catch (err) {
      setActionMessage(err.message)
    }
  }

  const handleCreatePost = async () => {
    if (!user || !newPost.trim()) return
    setPostLoading(true)
    try {
      let mediaUrl = null
      
      // Upload image first if selected
      if (selectedImage) {
        const uploadResult = await uploadImage(user.id, selectedImage)
        mediaUrl = uploadResult.mediaUrl
      }
      
      await createSocialPost(user.id, { 
        content: newPost.trim(),
        mediaUrl 
      })
      setNewPost("")
      setSelectedImage(null)
      setImagePreview(null)
      await loadData(user.id)
    } catch (err) {
      setActionMessage(err.message)
    } finally {
      setPostLoading(false)
    }
  }

  const handleImageSelect = (event) => {
    const file = event.target.files?.[0]
    if (file) {
      // Validate file type
      const allowedTypes = ["image/png", "image/jpeg", "image/gif", "image/webp"]
      if (!allowedTypes.includes(file.type)) {
        setActionMessage("Please select a PNG, JPG, GIF, or WebP image")
        return
      }
      // Validate file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        setActionMessage("Image must be less than 10MB")
        return
      }
      setSelectedImage(file)
      setImagePreview(URL.createObjectURL(file))
    }
  }

  const handleRemoveImage = () => {
    setSelectedImage(null)
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview)
    }
    setImagePreview(null)
  }

  const handleLikePost = async (postId) => {
    if (!user) return
    try {
      await likeSocialPost(user.id, postId)
      await loadData(user.id)
    } catch (err) {
      setActionMessage(err.message)
    }
  }

  const chartData = useMemo(() => dashboard?.emissions || [], [dashboard])

  if (loading) {
    return (
      <main className="min-h-screen bg-background px-4 py-6">
        <div className="mx-auto max-w-6xl space-y-4">
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </main>
    )
  }

  if (error) {
    return (
      <main className="min-h-screen bg-background px-4 py-6">
        <div className="mx-auto max-w-4xl space-y-4">
          <p className="text-destructive font-semibold">Error: {error}</p>
          <Button onClick={() => user?.id && loadData(user.id)}>Retry</Button>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-background">
      {/* Full Width Navbar */}
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-card/95 px-4 sm:px-6 lg:px-8 py-3 shadow-sm backdrop-blur-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <img 
              src="/logo.png" 
              alt="Renewv8" 
              className="h-8 sm:h-10 w-auto"
            />
            <div className="hidden md:block border-l border-border/50 pl-4">
              <p className="text-xs text-muted-foreground">Gas-free by 2040</p>
              <p className="text-sm font-medium text-foreground">Mission Control</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline text-sm text-muted-foreground">
              {dashboard?.user?.name}
            </span>
            <Badge variant="secondary" className="text-sm px-3 py-1.5 font-semibold">
              {dashboard?.user?.currentPoints ?? 0} pts
            </Badge>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="px-3 sm:px-4 lg:px-8 py-4 sm:py-6 safe-bottom">
        <div className="mx-auto max-w-6xl flex flex-col gap-4 sm:gap-6">
          {actionMessage && <p className="text-sm text-primary">{actionMessage}</p>}

          <Tabs defaultValue="overview" className="w-full">
          <TabsList className="flex w-full overflow-x-auto no-scrollbar gap-1 sm:grid sm:grid-cols-5">
            <TabsTrigger value="overview" className="flex-shrink-0 px-3 sm:px-4">Dashboard</TabsTrigger>
            <TabsTrigger value="challenges" className="flex-shrink-0 px-3 sm:px-4">Challenges</TabsTrigger>
            <TabsTrigger value="products" className="flex-shrink-0 px-3 sm:px-4">Products</TabsTrigger>
            <TabsTrigger value="companies" className="flex-shrink-0 px-3 sm:px-4">Companies</TabsTrigger>
            <TabsTrigger value="social" className="flex-shrink-0 px-3 sm:px-4">Social</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              <Card className="sm:col-span-2">
                <CardHeader>
                  <CardTitle>Gas thermometer</CardTitle>
                  <CardDescription>Live progress towards your weekly gas goal</CardDescription>
                </CardHeader>
                <CardContent>
                  <Thermometer data={dashboard?.thermometer} />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Energy consumption</CardTitle>
                  <CardDescription>Electricity + thermal demand snapshot</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <EnergyStat label="Gas usage" value={`${dashboard?.energy?.gasUsage ?? 0} kWh`} trend={dashboard?.energy?.trend} />
                  <EnergyStat
                    label="Electricity"
                    value={`${dashboard?.energy?.electricity ?? 0} kWh`}
                    trend={dashboard?.energy?.trend === "down" ? "up" : "flat"}
                  />
                  <EnergyStat label="Emissions avg" value={`${dashboard?.energy?.emissions ?? 0} kg`} trend="down" />
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Emissions history</CardTitle>
                <CardDescription>Per period gas usage vs. emissions</CardDescription>
              </CardHeader>
              <CardContent className="overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
                {chartData.length ? (
                  <ChartContainer config={chartConfig} className="h-[250px] sm:h-[300px] w-full min-w-[300px]">
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} width={40} />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Line type="monotone" dataKey="gasUsage" stroke="var(--color-gasUsage)" strokeWidth={2} />
                      <Line
                        type="monotone"
                        dataKey="emissionEstimate"
                        stroke="var(--color-emissionEstimate)"
                        strokeWidth={2}
                        strokeDasharray="5 5"
                      />
                    </LineChart>
                  </ChartContainer>
                ) : (
                  <p className="text-muted-foreground text-sm">No emission data yet.</p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recent activity</CardTitle>
                <CardDescription>Points earned from your actions</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 sm:space-y-4">
                {(dashboard?.ledger || []).map((entry) => (
                  <div key={entry.id} className="flex items-center justify-between gap-3 rounded-xl border px-3 sm:px-4 py-2.5 sm:py-3">
                    <div className="min-w-0 flex-1">
                      <p className="font-medium capitalize text-sm sm:text-base truncate">{entry.reason.replace("_", " ")}</p>
                      <p className="text-xs text-muted-foreground">{new Date(entry.timestamp).toLocaleString()}</p>
                    </div>
                    <Badge className="flex-shrink-0">{entry.delta > 0 ? `+${entry.delta}` : entry.delta} pts</Badge>
                  </div>
                ))}
                {!dashboard?.ledger?.length && <p className="text-muted-foreground text-sm">No point history yet.</p>}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="challenges">
            <Card>
              <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <CardTitle>Challenges</CardTitle>
                  <CardDescription>Complete tasks to earn more points</CardDescription>
                </div>
                <Button variant="outline" onClick={handleRegenerateChallenges} className="w-full sm:w-auto">
                  Regenerate
                </Button>
              </CardHeader>
              <CardContent className="space-y-3 sm:space-y-4">
                {(dashboard?.challenges || []).map((challenge) => (
                  <div key={challenge.id} className="rounded-2xl border p-3 sm:p-4">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm sm:text-base">{challenge.title}</p>
                        <p className="text-xs sm:text-sm text-muted-foreground line-clamp-2 sm:line-clamp-none">{challenge.description}</p>
                      </div>
                      <Badge variant={challenge.status === "completed" ? "default" : "outline"} className="flex-shrink-0 w-fit">
                        {challenge.points} pts
                      </Badge>
                    </div>
                    <div className="mt-3 sm:mt-4">
                      <Button
                        size="sm"
                        className="w-full sm:w-auto text-xs sm:text-sm"
                        disabled={challenge.status === "completed"}
                        onClick={() => handleCompleteChallenge(challenge.id)}
                      >
                        {challenge.status === "completed" ? "Completed" : "Mark complete"}
                      </Button>
                    </div>
                  </div>
                ))}
                {!dashboard?.challenges?.length && <p className="text-muted-foreground text-sm">No challenges yet.</p>}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="products">
            <Card>
              <CardHeader>
                <CardTitle>Product recommendations</CardTitle>
                <CardDescription>Gemini-powered suggestions tailored to your gas usage</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-3 sm:gap-4 sm:grid-cols-2">
                {(dashboard?.products || []).map((product) => (
                  <div key={product.id} className="rounded-2xl border p-4 sm:p-5 shadow-sm">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold text-sm sm:text-base">{product.title}</p>
                      <Badge variant="secondary" className="flex-shrink-0">{product.potentialPoints} pts</Badge>
                    </div>
                    <p className="mt-2 text-xs sm:text-sm text-muted-foreground line-clamp-3">{product.description}</p>
                    <div className="mt-3 sm:mt-4 flex flex-wrap items-center gap-2 sm:gap-3">
                      {product.actionUrl && (
                        <a
                          href={product.actionUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs sm:text-sm font-semibold text-primary underline underline-offset-4"
                        >
                          Learn more
                        </a>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-xs sm:text-sm"
                        disabled={product.status === "purchased"}
                        onClick={() => handlePurchaseProduct(product.id)}
                      >
                        {product.status === "purchased" ? "Purchased" : "Mark purchased"}
                      </Button>
                    </div>
                  </div>
                ))}
                {!dashboard?.products?.length && <p className="text-muted-foreground text-sm">No products yet.</p>}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="companies">
            <Card>
              <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <CardTitle>Company plans</CardTitle>
                  <CardDescription>Partner pathways for renewable conversion</CardDescription>
                </div>
                <Button variant="outline" onClick={handleRefreshPlans} className="w-full sm:w-auto">
                  Refresh plans
                </Button>
              </CardHeader>
              <CardContent className="space-y-3 sm:space-y-4">
                {(dashboard?.companyPlans || []).map((plan) => (
                  <div key={plan.id} className="rounded-2xl border p-4 sm:p-5">
                    <div className="flex flex-col gap-0.5 sm:gap-1">
                      <p className="text-base sm:text-lg font-semibold">{plan.title}</p>
                      <p className="text-xs sm:text-sm text-muted-foreground">{plan.provider}</p>
                    </div>
                    <p className="mt-2 sm:mt-3 text-xs sm:text-sm text-muted-foreground line-clamp-3 sm:line-clamp-none">{plan.description}</p>
                    {plan.incentive && <Badge className="mt-2 sm:mt-3 w-fit bg-secondary/20 text-secondary text-xs">{plan.incentive}</Badge>}
                    {plan.actionUrl && (
                      <a
                        href={plan.actionUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-2 sm:mt-3 inline-flex text-xs sm:text-sm font-semibold text-primary underline underline-offset-4"
                      >
                        View plan
                      </a>
                    )}
                  </div>
                ))}
                {!dashboard?.companyPlans?.length && <p className="text-muted-foreground text-sm">No plans yet.</p>}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="social">
            <div className="flex flex-col gap-6 lg:grid lg:grid-cols-[1.2fr_0.8fr]">
              {/* Post form first on mobile for better UX */}
              <Card className="order-1 lg:order-2">
                <CardHeader>
                  <CardTitle>Share your win</CardTitle>
                  <CardDescription>Earn points each time you post</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Textarea
                    placeholder="Describe how you reduced gas today..."
                    value={newPost}
                    onChange={(event) => setNewPost(event.target.value)}
                    rows={4}
                    className="min-h-[100px] sm:min-h-[120px]"
                  />
                  
                  {/* Image Upload Section */}
                  <div className="space-y-3">
                    {imagePreview ? (
                      <div className="relative">
                        <img
                          src={imagePreview}
                          alt="Preview"
                          className="w-full max-h-48 object-cover rounded-xl border"
                        />
                        <button
                          type="button"
                          onClick={handleRemoveImage}
                          className="absolute top-2 right-2 p-1.5 bg-destructive text-destructive-foreground rounded-full hover:bg-destructive/90 transition-colors"
                          aria-label="Remove image"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    ) : (
                      <label className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-border rounded-xl cursor-pointer hover:bg-muted/50 hover:border-primary/50 transition-colors">
                        <div className="flex flex-col items-center justify-center py-4">
                          <svg className="w-6 h-6 text-muted-foreground mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                          <p className="text-xs text-muted-foreground">Add a photo</p>
                        </div>
                        <input
                          type="file"
                          className="hidden"
                          accept="image/png,image/jpeg,image/gif,image/webp"
                          onChange={handleImageSelect}
                        />
                      </label>
                    )}
                  </div>

                  <Button className="w-full" onClick={handleCreatePost} disabled={postLoading || !newPost.trim()}>
                    {postLoading ? "Posting..." : "Publish"}
                  </Button>
                </CardContent>
              </Card>
              <Card className="order-2 lg:order-1">
                <CardHeader>
                  <CardTitle>Community feed</CardTitle>
                  <CardDescription>Share and celebrate gas-free actions</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3 sm:space-y-4">
                  {socialPosts.map((post) => (
                    <div key={post.id} className="rounded-2xl border p-3 sm:p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-semibold text-sm sm:text-base">{post.author?.name || "Neighbor"}</p>
                        <p className="text-xs text-muted-foreground">{new Date(post.createdAt).toLocaleString()}</p>
                      </div>
                      <p className="mt-2 text-sm text-foreground">{post.content}</p>
                      {post.mediaUrl && (
                        <div className="mt-3">
                          <img
                            src={post.mediaUrl.startsWith("http") ? post.mediaUrl : `${process.env.NEXT_PUBLIC_API_BASE || "http://localhost:5000"}${post.mediaUrl}`}
                            alt="Post image"
                            className="w-full max-h-64 object-cover rounded-xl border"
                            loading="lazy"
                          />
                        </div>
                      )}
                      <div className="mt-3 flex items-center gap-3">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => handleLikePost(post.id)}
                          className={post.hasLiked ? "text-red-500" : ""}
                        >
                          {post.hasLiked ? "❤️" : "🤍"} {post.likes}
                        </Button>
                      </div>
                    </div>
                  ))}
                  {!socialPosts.length && <p className="text-muted-foreground text-sm">No posts yet.</p>}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
        </div>
      </div>
    </main>
  )
}

function Thermometer({ data }) {
  if (!data) return null
  const percent = Math.min(100, Math.max(0, Math.round(data.percent || 0)))
  
  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-end sm:gap-8">
      {/* Thermometer SVG */}
      <svg viewBox="0 0 80 200" className="h-40 sm:h-56 w-auto" aria-label="Gas usage thermometer">
        {/* Outer thermometer body - gray stroke */}
        <path
          d="M30 20 Q30 10 40 10 Q50 10 50 20 L50 140 Q50 145 52 150 Q60 160 60 175 Q60 195 40 195 Q20 195 20 175 Q20 160 28 150 Q30 145 30 140 Z"
          fill="none"
          stroke="#6b7280"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        
        {/* Inner white background */}
        <path
          d="M30 20 Q30 10 40 10 Q50 10 50 20 L50 140 Q50 145 52 150 Q60 160 60 175 Q60 195 40 195 Q20 195 20 175 Q20 160 28 150 Q30 145 30 140 Z"
          fill="white"
        />
        
        {/* Liquid fill - coral/salmon color */}
        <clipPath id="thermometer-clip">
          <path d="M33 22 L33 142 Q33 147 30 152 Q24 162 24 175 Q24 191 40 191 Q56 191 56 175 Q56 162 50 152 Q47 147 47 142 L47 22 Q47 14 40 14 Q33 14 33 22 Z" />
        </clipPath>
        <g clipPath="url(#thermometer-clip)">
          {/* Background fill (empty state) */}
          <rect x="24" y="14" width="32" height="180" fill="#fef2f2" />
          {/* Liquid level */}
          <rect 
            x="24" 
            y={14 + (1 - percent / 100) * 110} 
            width="32" 
            height={110 * (percent / 100) + 70} 
            fill="#f87171"
            className="transition-all duration-500"
          />
        </g>
        
        {/* Bulb highlight */}
        <ellipse cx="34" cy="172" rx="6" ry="8" fill="rgba(255,255,255,0.4)" />
        
        {/* Tick marks on the right */}
        <line x1="54" y1="30" x2="62" y2="30" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" />
        <line x1="54" y1="60" x2="62" y2="60" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" />
        <line x1="54" y1="90" x2="62" y2="90" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" />
        <line x1="54" y1="120" x2="60" y2="120" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" />
      </svg>
      
      {/* Stats */}
      <div className="text-center sm:text-left">
        <p className="text-2xl sm:text-3xl font-bold text-foreground">{data.value} kWh</p>
        <p className="text-xs sm:text-sm text-muted-foreground">Current usage</p>
        <div className="mt-2 flex items-center justify-center sm:justify-start gap-2">
          <span className="inline-block h-2.5 w-2.5 sm:h-3 sm:w-3 rounded-full bg-emerald-500" />
          <p className="text-xs sm:text-sm text-muted-foreground">Target: {data.target} kWh</p>
        </div>
        <p className="mt-1 text-xs text-muted-foreground">{percent}% of goal</p>
      </div>
    </div>
  )
}

function EnergyStat({ label, value, trend = "flat" }) {
  const trendLabel = trend === "down" ? "↘" : trend === "up" ? "↗" : "→"
  return (
    <div className="flex items-center justify-between rounded-xl border px-4 py-3">
      <div>
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="text-lg font-semibold">{value}</p>
      </div>
      <span className="text-2xl">{trendLabel}</span>
    </div>
  )
}

