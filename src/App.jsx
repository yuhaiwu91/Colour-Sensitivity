import { useState, useEffect } from 'react'

function App() {
  const [level, setLevel] = useState(1)
  const [score, setScore] = useState(0)
  const [gameStarted, setGameStarted] = useState(false)
  const [startTime, setStartTime] = useState(null)
  const [elapsedTime, setElapsedTime] = useState(0)
  const [grid, setGrid] = useState([])
  const [differentIndex, setDifferentIndex] = useState(0)
  const [baseColor, setBaseColor] = useState({ r: 0, g: 0, b: 0 })
  const [diffColor, setDiffColor] = useState({ r: 0, g: 0, b: 0 })
  const [showFeedback, setShowFeedback] = useState(false)
  const [feedbackType, setFeedbackType] = useState('')

  // 生成随机颜色
  const generateRandomColor = () => {
    return {
      r: Math.floor(Math.random() * 256),
      g: Math.floor(Math.random() * 256),
      b: Math.floor(Math.random() * 256)
    }
  }

  // 根据难度计算色差
  const calculateColorDifference = (level) => {
    // 难度越高，色差越小
    const baseDiff = 50
    const reduction = Math.min(level - 1, 15) * 2
    return Math.max(baseDiff - reduction, 5)
  }

  // 生成新的游戏网格
  const generateNewGrid = () => {
    const base = generateRandomColor()
    const colorDiff = calculateColorDifference(level)

    // 随机选择一个颜色通道进行微调
    const channel = ['r', 'g', 'b'][Math.floor(Math.random() * 3)]
    const diff = { ...base }

    // 确保颜色差异在有效范围内
    if (base[channel] + colorDiff <= 255) {
      diff[channel] = base[channel] + colorDiff
    } else {
      diff[channel] = base[channel] - colorDiff
    }

    setBaseColor(base)
    setDiffColor(diff)

    const newGrid = Array(25).fill(0)
    const diffIndex = Math.floor(Math.random() * 25)
    setDifferentIndex(diffIndex)
    setGrid(newGrid)
  }

  // 开始游戏
  const startGame = () => {
    setGameStarted(true)
    setScore(0)
    setLevel(1)
    setStartTime(Date.now())
    generateNewGrid()
  }

  // 处理方块点击
  const handleBlockClick = (index) => {
    if (!gameStarted) return

    if (index === differentIndex) {
      // 答对了
      setScore(score + 1)
      setLevel(level + 1)
      setFeedbackType('correct')
      setShowFeedback(true)
      setTimeout(() => {
        setShowFeedback(false)
        generateNewGrid()
      }, 500)
    } else {
      // 答错了
      setFeedbackType('wrong')
      setShowFeedback(true)
      setTimeout(() => {
        setShowFeedback(false)
        setGameStarted(false)
      }, 1000)
    }
  }

  // 计时器
  useEffect(() => {
    let interval
    if (gameStarted && startTime) {
      interval = setInterval(() => {
        setElapsedTime(Math.floor((Date.now() - startTime) / 1000))
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [gameStarted, startTime])

  // 格式化时间
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  // 将颜色对象转换为 RGB 字符串
  const colorToRgb = (color) => {
    return `rgb(${color.r}, ${color.g}, ${color.b})`
  }

  // 计算色差百分比
  const calculateColorDiffPercentage = () => {
    const diff = Math.abs(baseColor.r - diffColor.r) +
                 Math.abs(baseColor.g - diffColor.g) +
                 Math.abs(baseColor.b - diffColor.b)
    return ((diff / (255 * 3)) * 100).toFixed(2)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        {/* 标题 */}
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-2">
            色彩敏感度挑战
          </h1>
          <p className="text-gray-600 text-sm md:text-base">
            找出颜色不同的那一个方块
          </p>
        </div>

        {!gameStarted ? (
          // 开始界面
          <div className="bg-white rounded-3xl shadow-2xl p-8 md:p-12 text-center">
            <div className="mb-8">
              <div className="text-6xl mb-4">🎨</div>
              <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-4">
                {score > 0 ? '游戏结束！' : '准备开始'}
              </h2>
              {score > 0 && (
                <div className="space-y-2 mb-6">
                  <p className="text-xl text-gray-700">
                    最终得分: <span className="font-bold text-purple-600">{score}</span>
                  </p>
                  <p className="text-xl text-gray-700">
                    用时: <span className="font-bold text-blue-600">{formatTime(elapsedTime)}</span>
                  </p>
                  <p className="text-lg text-gray-600">
                    达到难度等级: {level - 1}
                  </p>
                </div>
              )}
              <div className="text-gray-600 space-y-2 mb-8">
                <p>• 在 5×5 的网格中找出颜色不同的方块</p>
                <p>• 难度会随着你的正确答案递增</p>
                <p>• 色差会越来越小，挑战你的色彩感知力</p>
              </div>
            </div>
            <button
              onClick={startGame}
              className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-bold py-4 px-12 rounded-full text-lg transition-all transform hover:scale-105 shadow-lg"
            >
              {score > 0 ? '再玩一次' : '开始游戏'}
            </button>
          </div>
        ) : (
          // 游戏界面
          <div className="space-y-6">
            {/* 游戏信息栏 */}
            <div className="bg-white rounded-2xl shadow-lg p-4 md:p-6">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-gray-600 text-sm mb-1">难度等级</p>
                  <p className="text-2xl md:text-3xl font-bold text-purple-600">{level}</p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm mb-1">得分</p>
                  <p className="text-2xl md:text-3xl font-bold text-pink-600">{score}</p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm mb-1">用时</p>
                  <p className="text-2xl md:text-3xl font-bold text-blue-600">{formatTime(elapsedTime)}</p>
                </div>
              </div>
            </div>

            {/* 游戏网格 */}
            <div className="bg-white rounded-2xl shadow-lg p-4 md:p-8">
              <div className="grid grid-cols-5 gap-2 md:gap-3 aspect-square">
                {grid.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => handleBlockClick(index)}
                    className="w-full h-full rounded-lg transition-all hover:scale-95 active:scale-90 shadow-md hover:shadow-xl"
                    style={{
                      backgroundColor: index === differentIndex
                        ? colorToRgb(diffColor)
                        : colorToRgb(baseColor)
                    }}
                  />
                ))}
              </div>
            </div>

            {/* 色彩差异说明 */}
            <div className="bg-white rounded-2xl shadow-lg p-4 md:p-6">
              <h3 className="text-lg font-bold text-gray-800 mb-3">当前色彩差异</h3>
              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <div
                      className="w-12 h-12 rounded-lg shadow-md"
                      style={{ backgroundColor: colorToRgb(baseColor) }}
                    />
                    <div className="text-sm text-gray-600">
                      <p className="font-mono">RGB({baseColor.r}, {baseColor.g}, {baseColor.b})</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div
                      className="w-12 h-12 rounded-lg shadow-md"
                      style={{ backgroundColor: colorToRgb(diffColor) }}
                    />
                    <div className="text-sm text-gray-600">
                      <p className="font-mono">RGB({diffColor.r}, {diffColor.g}, {diffColor.b})</p>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600 mb-1">色差程度</p>
                  <p className="text-2xl font-bold text-purple-600">{calculateColorDiffPercentage()}%</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 反馈动画 */}
        {showFeedback && (
          <div className="fixed inset-0 flex items-center justify-center pointer-events-none z-50">
            <div className={`text-6xl md:text-8xl animate-bounce ${
              feedbackType === 'correct' ? 'scale-100' : 'scale-110'
            }`}>
              {feedbackType === 'correct' ? '✓' : '✗'}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default App
