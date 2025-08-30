import OpenAI from 'openai'

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: import.meta.env.VITE_OPENAI_API_KEY || '',
  baseURL: "https://openrouter.ai/api/v1",
  dangerouslyAllowBrowser: true,
})

export const generateFastingPlan = async (userData) => {
  try {
    const prompt = `Create a personalized intermittent fasting plan for a ${userData.age}-year-old ${userData.gender} weighing ${userData.weight}kg.

Their goal is: ${userData.goal}
Sleep schedule: ${userData.sleepTime} to ${userData.wakeTime}
Experience level: ${userData.experience}

Please respond with a JSON object containing:
{
  "type": "16:8", // e.g., 16:8, 14:10, 18:6, 20:4, OMAD
  "fastingHours": 16,
  "eatingHours": 8,
  "startTime": "20:00", // when to start fasting
  "endTime": "12:00", // when to break fast
  "description": "Fast for 16 hours, eat within an 8-hour window",
  "tips": ["Stay hydrated", "Start gradually", "Listen to your body"],
  "schedule": {
    "fastingWindow": "8:00 PM - 12:00 PM",
    "eatingWindow": "12:00 PM - 8:00 PM"
  }
}

Consider their sleep schedule and experience level to recommend the best fasting window.`

    const completion = await openai.chat.completions.create({
      model: "google/gemini-2.0-flash-001",
      messages: [
        {
          role: "system",
          content: "You are an expert nutritionist and intermittent fasting coach. Provide safe, evidence-based recommendations."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 1000
    })

    const response = completion.choices[0].message.content
    
    // Try to parse JSON response
    try {
      return JSON.parse(response)
    } catch (parseError) {
      console.error('Failed to parse AI response:', parseError)
      // Return fallback plan
      return {
        type: '16:8',
        fastingHours: 16,
        eatingHours: 8,
        startTime: '20:00',
        endTime: '12:00',
        description: 'Fast for 16 hours, eat within an 8-hour window',
        tips: ['Stay hydrated during your fast', 'Start gradually if you\'re new to fasting', 'Listen to your body'],
        schedule: {
          fastingWindow: '8:00 PM - 12:00 PM',
          eatingWindow: '12:00 PM - 8:00 PM'
        }
      }
    }
  } catch (error) {
    console.error('Error generating fasting plan:', error)
    throw new Error('Failed to generate personalized plan')
  }
}

export const chatWithAI = async (context) => {
  try {
    const { user, fastingData, currentMessage, chatHistory } = context
    
    const systemPrompt = `You are a supportive AI fasting coach for FastFlow app. The user is following a ${user?.fastingPlan?.type || '16:8'} intermittent fasting plan.

User context:
- Age: ${user?.age}, Gender: ${user?.gender}, Weight: ${user?.weight}kg
- Goal: ${user?.goal}
- Current fasting plan: ${user?.fastingPlan?.type || '16:8'}
- Total hours fasted: ${fastingData?.totalHoursFasted || 0}
- Current streak: ${fastingData?.streak || 0}
- Currently fasting: ${fastingData?.currentFast ? 'Yes' : 'No'}

Guidelines:
1. Be supportive, encouraging, and empathetic
2. Provide practical, evidence-based advice
3. Keep responses concise (2-3 sentences max)
4. Focus on their specific situation and goals
5. If they mention serious health concerns, recommend consulting a healthcare provider
6. Celebrate their progress and milestones
7. Offer specific tips for common fasting challenges

Respond to their message naturally and helpfully.`

    const messages = [
      { role: "system", content: systemPrompt },
      ...chatHistory.slice(-3).map(msg => ({
        role: msg.type === 'user' ? 'user' : 'assistant',
        content: msg.message
      })),
      { role: "user", content: currentMessage }
    ]

    const completion = await openai.chat.completions.create({
      model: "google/gemini-2.0-flash-001",
      messages,
      temperature: 0.8,
      max_tokens: 200
    })

    return completion.choices[0].message.content
  } catch (error) {
    console.error('Error in AI chat:', error)
    throw new Error('Failed to get AI response')
  }
}

export const generateWeeklyPlanUpdate = async (userData, fastingHistory) => {
  try {
    const prompt = `Based on the user's fasting history from the past week, suggest an updated fasting plan.

Current plan: ${userData.fastingPlan?.type}
Goal: ${userData.goal}
Weekly fasting sessions: ${fastingHistory.length}
Average duration: ${fastingHistory.reduce((sum, fast) => {
  const start = new Date(fast.startTime)
  const end = new Date(fast.actualEndTime || fast.endTime)
  return sum + (end - start) / (1000 * 60 * 60)
}, 0) / fastingHistory.length || 0} hours

Respond with a JSON object suggesting either:
1. Keep current plan
2. Increase challenge (longer fasting window)
3. Decrease challenge (shorter fasting window)
4. Try different timing

Include reasoning and specific recommendations.`

    const completion = await openai.chat.completions.create({
      model: "google/gemini-2.0-flash-001",
      messages: [
        {
          role: "system",
          content: "You are an expert fasting coach providing weekly plan updates based on user progress."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 500
    })

    return completion.choices[0].message.content
  } catch (error) {
    console.error('Error generating weekly update:', error)
    throw new Error('Failed to generate weekly update')
  }
}