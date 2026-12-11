(function () {
  "use strict";

  const FLAGS = [
  {
    "code": "jp",
    "name": "日本",
    "kana": "にほん",
    "ruby": [
      [
        "日本",
        "にほん"
      ]
    ],
    "difficulty": "exclude",
    "hues": [
      "red"
    ],
    "pinColors": [
      {
        "hex": "#BC002D",
        "rgb": {
          "r": 188,
          "g": 0,
          "b": 45
        },
        "hue": "red"
      }
    ]
  },
  {
    "code": "fr",
    "name": "フランス",
    "kana": "フランス",
    "ruby": [
      "フランス"
    ],
    "difficulty": "beginner",
    "hues": [
      "blue",
      "red"
    ],
    "pinColors": [
      {
        "hex": "#000091",
        "rgb": {
          "r": 0,
          "g": 0,
          "b": 145
        },
        "hue": "blue"
      },
      {
        "hex": "#E1000F",
        "rgb": {
          "r": 225,
          "g": 0,
          "b": 15
        },
        "hue": "red"
      }
    ]
  },
  {
    "code": "it",
    "name": "イタリア",
    "kana": "イタリア",
    "ruby": [
      "イタリア"
    ],
    "difficulty": "beginner",
    "hues": [
      "green",
      "red"
    ],
    "pinColors": [
      {
        "hex": "#009246",
        "rgb": {
          "r": 0,
          "g": 146,
          "b": 70
        },
        "hue": "green"
      },
      {
        "hex": "#CE2B37",
        "rgb": {
          "r": 206,
          "g": 43,
          "b": 55
        },
        "hue": "red"
      }
    ]
  },
  {
    "code": "de",
    "name": "ドイツ",
    "kana": "ドイツ",
    "ruby": [
      "ドイツ"
    ],
    "difficulty": "beginner",
    "hues": [
      "red",
      "yellow"
    ],
    "pinColors": [
      {
        "hex": "#FF0000",
        "rgb": {
          "r": 255,
          "g": 0,
          "b": 0
        },
        "hue": "red"
      },
      {
        "hex": "#FFCC00",
        "rgb": {
          "r": 255,
          "g": 204,
          "b": 0
        },
        "hue": "yellow"
      }
    ]
  },
  {
    "code": "se",
    "name": "スウェーデン",
    "kana": "スウェーデン",
    "ruby": [
      "スウェーデン"
    ],
    "difficulty": "beginner",
    "hues": [
      "blue",
      "yellow"
    ],
    "pinColors": [
      {
        "hex": "#005293",
        "rgb": {
          "r": 0,
          "g": 82,
          "b": 147
        },
        "hue": "blue"
      },
      {
        "hex": "#FECB00",
        "rgb": {
          "r": 254,
          "g": 203,
          "b": 0
        },
        "hue": "yellow"
      }
    ]
  },
  {
    "code": "br",
    "name": "ブラジル",
    "kana": "ブラジル",
    "ruby": [
      "ブラジル"
    ],
    "difficulty": "beginner",
    "hues": [
      "green",
      "blue"
    ],
    "pinColors": [
      {
        "hex": "#229E45",
        "rgb": {
          "r": 34,
          "g": 158,
          "b": 69
        },
        "hue": "green"
      },
      {
        "hex": "#2B49A3",
        "rgb": {
          "r": 43,
          "g": 73,
          "b": 163
        },
        "hue": "blue"
      }
    ]
  },
  {
    "code": "ua",
    "name": "ウクライナ",
    "kana": "ウクライナ",
    "ruby": [
      "ウクライナ"
    ],
    "difficulty": "beginner",
    "hues": [
      "blue",
      "yellow"
    ],
    "pinColors": [
      {
        "hex": "#0057B8",
        "rgb": {
          "r": 0,
          "g": 87,
          "b": 184
        },
        "hue": "blue"
      },
      {
        "hex": "#FFD700",
        "rgb": {
          "r": 255,
          "g": 215,
          "b": 0
        },
        "hue": "yellow"
      }
    ]
  },
  {
    "code": "be",
    "name": "ベルギー",
    "kana": "ベルギー",
    "ruby": [
      "ベルギー"
    ],
    "difficulty": "beginner",
    "hues": [
      "yellow",
      "red"
    ],
    "pinColors": [
      {
        "hex": "#FFD90C",
        "rgb": {
          "r": 255,
          "g": 217,
          "b": 12
        },
        "hue": "yellow"
      },
      {
        "hex": "#F31830",
        "rgb": {
          "r": 243,
          "g": 24,
          "b": 48
        },
        "hue": "red"
      }
    ]
  },
  {
    "code": "ie",
    "name": "アイルランド",
    "kana": "アイルランド",
    "ruby": [
      "アイルランド"
    ],
    "difficulty": "beginner",
    "hues": [
      "green",
      "orange"
    ],
    "pinColors": [
      {
        "hex": "#009A49",
        "rgb": {
          "r": 0,
          "g": 154,
          "b": 73
        },
        "hue": "green"
      },
      {
        "hex": "#FF7900",
        "rgb": {
          "r": 255,
          "g": 121,
          "b": 0
        },
        "hue": "orange"
      }
    ]
  },
  {
    "code": "nl",
    "name": "オランダ",
    "kana": "オランダ",
    "ruby": [
      "オランダ"
    ],
    "difficulty": "beginner",
    "hues": [
      "red",
      "blue"
    ],
    "pinColors": [
      {
        "hex": "#AE1C28",
        "rgb": {
          "r": 174,
          "g": 28,
          "b": 40
        },
        "hue": "red"
      },
      {
        "hex": "#21468B",
        "rgb": {
          "r": 33,
          "g": 70,
          "b": 139
        },
        "hue": "blue"
      }
    ]
  },
  {
    "code": "es",
    "name": "スペイン",
    "kana": "スペイン",
    "ruby": [
      "スペイン"
    ],
    "difficulty": "beginner",
    "hues": [
      "red",
      "yellow"
    ],
    "pinColors": [
      {
        "hex": "#AA151B",
        "rgb": {
          "r": 170,
          "g": 21,
          "b": 27
        },
        "hue": "red"
      },
      {
        "hex": "#F1BF00",
        "rgb": {
          "r": 241,
          "g": 191,
          "b": 0
        },
        "hue": "yellow"
      }
    ]
  },
  {
    "code": "in",
    "name": "インド",
    "kana": "インド",
    "ruby": [
      "インド"
    ],
    "difficulty": "intermediate",
    "hues": [
      "orange",
      "green"
    ],
    "pinColors": [
      {
        "hex": "#FF9933",
        "rgb": {
          "r": 255,
          "g": 153,
          "b": 51
        },
        "hue": "orange"
      },
      {
        "hex": "#128807",
        "rgb": {
          "r": 18,
          "g": 136,
          "b": 7
        },
        "hue": "green"
      }
    ]
  },
  {
    "code": "ca",
    "name": "カナダ",
    "kana": "カナダ",
    "ruby": [
      "カナダ"
    ],
    "difficulty": "beginner",
    "hues": [
      "red"
    ],
    "pinColors": [
      {
        "hex": "#D52B1E",
        "rgb": {
          "r": 213,
          "g": 43,
          "b": 30
        },
        "hue": "red"
      }
    ]
  },
  {
    "code": "ch",
    "name": "スイス",
    "kana": "スイス",
    "ruby": [
      "スイス"
    ],
    "difficulty": "beginner",
    "hues": [
      "red"
    ],
    "pinColors": [
      {
        "hex": "#FF0000",
        "rgb": {
          "r": 255,
          "g": 0,
          "b": 0
        },
        "hue": "red"
      }
    ]
  },
  {
    "code": "dk",
    "name": "デンマーク",
    "kana": "デンマーク",
    "ruby": [
      "デンマーク"
    ],
    "difficulty": "beginner",
    "hues": [
      "red"
    ],
    "pinColors": [
      {
        "hex": "#C8102E",
        "rgb": {
          "r": 200,
          "g": 16,
          "b": 46
        },
        "hue": "red"
      }
    ]
  },
  {
    "code": "fi",
    "name": "フィンランド",
    "kana": "フィンランド",
    "ruby": [
      "フィンランド"
    ],
    "difficulty": "beginner",
    "hues": [
      "blue"
    ],
    "pinColors": [
      {
        "hex": "#002F6C",
        "rgb": {
          "r": 0,
          "g": 47,
          "b": 108
        },
        "hue": "blue"
      }
    ]
  },
  {
    "code": "no",
    "name": "ノルウェー",
    "kana": "ノルウェー",
    "ruby": [
      "ノルウェー"
    ],
    "difficulty": "beginner",
    "hues": [
      "red",
      "blue"
    ],
    "pinColors": [
      {
        "hex": "#ED2939",
        "rgb": {
          "r": 237,
          "g": 41,
          "b": 57
        },
        "hue": "red"
      },
      {
        "hex": "#002664",
        "rgb": {
          "r": 0,
          "g": 38,
          "b": 100
        },
        "hue": "blue"
      }
    ]
  },
  {
    "code": "pl",
    "name": "ポーランド",
    "kana": "ポーランド",
    "ruby": [
      "ポーランド"
    ],
    "difficulty": "exclude",
    "hues": [
      "red"
    ],
    "pinColors": [
      {
        "hex": "#DC143C",
        "rgb": {
          "r": 220,
          "g": 20,
          "b": 60
        },
        "hue": "red"
      }
    ]
  },
  {
    "code": "at",
    "name": "オーストリア",
    "kana": "オーストリア",
    "ruby": [
      "オーストリア"
    ],
    "difficulty": "beginner",
    "hues": [
      "red"
    ],
    "pinColors": [
      {
        "hex": "#C8102E",
        "rgb": {
          "r": 200,
          "g": 16,
          "b": 46
        },
        "hue": "red"
      }
    ]
  },
  {
    "code": "hu",
    "name": "ハンガリー",
    "kana": "ハンガリー",
    "ruby": [
      "ハンガリー"
    ],
    "difficulty": "intermediate",
    "hues": [
      "red",
      "green"
    ],
    "pinColors": [
      {
        "hex": "#D43516",
        "rgb": {
          "r": 212,
          "g": 53,
          "b": 22
        },
        "hue": "red"
      },
      {
        "hex": "#388D00",
        "rgb": {
          "r": 56,
          "g": 141,
          "b": 0
        },
        "hue": "green"
      }
    ]
  },
  {
    "code": "ro",
    "name": "ルーマニア",
    "kana": "ルーマニア",
    "ruby": [
      "ルーマニア"
    ],
    "difficulty": "intermediate",
    "hues": [
      "blue",
      "red"
    ],
    "pinColors": [
      {
        "hex": "#00319C",
        "rgb": {
          "r": 0,
          "g": 49,
          "b": 156
        },
        "hue": "blue"
      },
      {
        "hex": "#DE2110",
        "rgb": {
          "r": 222,
          "g": 33,
          "b": 16
        },
        "hue": "red"
      }
    ]
  },
  {
    "code": "co",
    "name": "コロンビア",
    "kana": "コロンビア",
    "ruby": [
      "コロンビア"
    ],
    "difficulty": "intermediate",
    "hues": [
      "blue",
      "red"
    ],
    "pinColors": [
      {
        "hex": "#00148E",
        "rgb": {
          "r": 0,
          "g": 20,
          "b": 142
        },
        "hue": "blue"
      },
      {
        "hex": "#DA0010",
        "rgb": {
          "r": 218,
          "g": 0,
          "b": 16
        },
        "hue": "red"
      }
    ]
  },
  {
    "code": "ar",
    "name": "アルゼンチン",
    "kana": "アルゼンチン",
    "ruby": [
      "アルゼンチン"
    ],
    "difficulty": "intermediate",
    "hues": [
      "blue"
    ],
    "pinColors": [
      {
        "hex": "#74ACDF",
        "rgb": {
          "r": 116,
          "g": 172,
          "b": 223
        },
        "hue": "blue"
      }
    ]
  },
  {
    "code": "vn",
    "name": "ベトナム",
    "kana": "ベトナム",
    "ruby": [
      "ベトナム"
    ],
    "difficulty": "beginner",
    "hues": [
      "red"
    ],
    "pinColors": [
      {
        "hex": "#DA251D",
        "rgb": {
          "r": 218,
          "g": 37,
          "b": 29
        },
        "hue": "red"
      }
    ]
  },
  {
    "code": "bd",
    "name": "バングラデシュ",
    "kana": "バングラデシュ",
    "ruby": [
      "バングラデシュ"
    ],
    "difficulty": "exclude",
    "hues": [
      "green",
      "red"
    ],
    "pinColors": [
      {
        "hex": "#006A4E",
        "rgb": {
          "r": 0,
          "g": 106,
          "b": 78
        },
        "hue": "green"
      },
      {
        "hex": "#F42A41",
        "rgb": {
          "r": 244,
          "g": 42,
          "b": 65
        },
        "hue": "red"
      }
    ]
  },
  {
    "code": "kr",
    "name": "韓国",
    "kana": "かんこく",
    "ruby": [
      [
        "韓国",
        "かんこく"
      ]
    ],
    "difficulty": "beginner",
    "hues": [
      "red",
      "blue"
    ],
    "pinColors": [
      {
        "hex": "#CD2E3A",
        "rgb": {
          "r": 205,
          "g": 46,
          "b": 58
        },
        "hue": "red"
      },
      {
        "hex": "#0047A0",
        "rgb": {
          "r": 0,
          "g": 71,
          "b": 160
        },
        "hue": "blue"
      }
    ]
  },
  {
    "code": "cn",
    "name": "中国",
    "kana": "ちゅうごく",
    "ruby": [
      [
        "中国",
        "ちゅうごく"
      ]
    ],
    "difficulty": "beginner",
    "hues": [
      "red"
    ],
    "pinColors": [
      {
        "hex": "#EE1C25",
        "rgb": {
          "r": 238,
          "g": 28,
          "b": 37
        },
        "hue": "red"
      }
    ]
  },
  {
    "code": "tw",
    "name": "台湾",
    "kana": "たいわん",
    "ruby": [
      [
        "台湾",
        "たいわん"
      ]
    ],
    "difficulty": "intermediate",
    "hues": [
      "blue",
      "red"
    ],
    "pinColors": [
      {
        "hex": "#000095",
        "rgb": {
          "r": 0,
          "g": 0,
          "b": 149
        },
        "hue": "blue"
      },
      {
        "hex": "#FF0000",
        "rgb": {
          "r": 255,
          "g": 0,
          "b": 0
        },
        "hue": "red"
      }
    ]
  },
  {
    "code": "th",
    "name": "タイ",
    "kana": "タイ",
    "ruby": [
      "タイ"
    ],
    "difficulty": "intermediate",
    "hues": [
      "red"
    ],
    "pinColors": [
      {
        "hex": "#A51931",
        "rgb": {
          "r": 165,
          "g": 25,
          "b": 49
        },
        "hue": "red"
      }
    ]
  },
  {
    "code": "id",
    "name": "インドネシア",
    "kana": "インドネシア",
    "ruby": [
      "インドネシア"
    ],
    "difficulty": "exclude",
    "hues": [
      "red"
    ],
    "pinColors": [
      {
        "hex": "#E70011",
        "rgb": {
          "r": 231,
          "g": 0,
          "b": 17
        },
        "hue": "red"
      }
    ]
  },
  {
    "code": "ph",
    "name": "フィリピン",
    "kana": "フィリピン",
    "ruby": [
      "フィリピン"
    ],
    "difficulty": "intermediate",
    "hues": [
      "blue",
      "red"
    ],
    "pinColors": [
      {
        "hex": "#0038A8",
        "rgb": {
          "r": 0,
          "g": 56,
          "b": 168
        },
        "hue": "blue"
      },
      {
        "hex": "#CE1126",
        "rgb": {
          "r": 206,
          "g": 17,
          "b": 38
        },
        "hue": "red"
      }
    ]
  },
  {
    "code": "my",
    "name": "マレーシア",
    "kana": "マレーシア",
    "ruby": [
      "マレーシア"
    ],
    "difficulty": "intermediate",
    "hues": [
      "blue",
      "red"
    ],
    "pinColors": [
      {
        "hex": "#000066",
        "rgb": {
          "r": 0,
          "g": 0,
          "b": 102
        },
        "hue": "blue"
      },
      {
        "hex": "#CC0000",
        "rgb": {
          "r": 204,
          "g": 0,
          "b": 0
        },
        "hue": "red"
      }
    ]
  },
  {
    "code": "sg",
    "name": "シンガポール",
    "kana": "シンガポール",
    "ruby": [
      "シンガポール"
    ],
    "difficulty": "intermediate",
    "hues": [
      "red"
    ],
    "pinColors": [
      {
        "hex": "#DF0000",
        "rgb": {
          "r": 223,
          "g": 0,
          "b": 0
        },
        "hue": "red"
      }
    ]
  },
  {
    "code": "pk",
    "name": "パキスタン",
    "kana": "パキスタン",
    "ruby": [
      "パキスタン"
    ],
    "difficulty": "intermediate",
    "hues": [
      "green"
    ],
    "pinColors": [
      {
        "hex": "#0C590B",
        "rgb": {
          "r": 12,
          "g": 89,
          "b": 11
        },
        "hue": "green"
      }
    ]
  },
  {
    "code": "lk",
    "name": "スリランカ",
    "kana": "スリランカ",
    "ruby": [
      "スリランカ"
    ],
    "difficulty": "advanced",
    "hues": [
      "cyan",
      "orange",
      "red"
    ],
    "pinColors": [
      {
        "hex": "#005641",
        "rgb": {
          "r": 0,
          "g": 86,
          "b": 65
        },
        "hue": "cyan"
      },
      {
        "hex": "#FF5B00",
        "rgb": {
          "r": 255,
          "g": 91,
          "b": 0
        },
        "hue": "orange"
      },
      {
        "hex": "#8D2029",
        "rgb": {
          "r": 141,
          "g": 32,
          "b": 41
        },
        "hue": "red"
      }
    ]
  },
  {
    "code": "mn",
    "name": "モンゴル",
    "kana": "モンゴル",
    "ruby": [
      "モンゴル"
    ],
    "difficulty": "advanced",
    "hues": [
      "red",
      "blue"
    ],
    "pinColors": [
      {
        "hex": "#DA2032",
        "rgb": {
          "r": 218,
          "g": 32,
          "b": 50
        },
        "hue": "red"
      },
      {
        "hex": "#0066B3",
        "rgb": {
          "r": 0,
          "g": 102,
          "b": 179
        },
        "hue": "blue"
      }
    ]
  },
  {
    "code": "kz",
    "name": "カザフスタン",
    "kana": "カザフスタン",
    "ruby": [
      "カザフスタン"
    ],
    "difficulty": "advanced",
    "hues": [
      "cyan"
    ],
    "pinColors": [
      {
        "hex": "#00ABC2",
        "rgb": {
          "r": 0,
          "g": 171,
          "b": 194
        },
        "hue": "cyan"
      }
    ]
  },
  {
    "code": "tr",
    "name": "トルコ",
    "kana": "トルコ",
    "ruby": [
      "トルコ"
    ],
    "difficulty": "beginner",
    "hues": [
      "red"
    ],
    "pinColors": [
      {
        "hex": "#E30A17",
        "rgb": {
          "r": 227,
          "g": 10,
          "b": 23
        },
        "hue": "red"
      }
    ]
  },
  {
    "code": "sa",
    "name": "サウジアラビア",
    "kana": "サウジアラビア",
    "ruby": [
      "サウジアラビア"
    ],
    "difficulty": "intermediate",
    "hues": [
      "green"
    ],
    "pinColors": [
      {
        "hex": "#165D31",
        "rgb": {
          "r": 22,
          "g": 93,
          "b": 49
        },
        "hue": "green"
      }
    ]
  },
  {
    "code": "ae",
    "name": "アラブ首長国連邦",
    "kana": "あらぶしゅちょうこくれんぽう",
    "ruby": [
      "アラブ",
      [
        "首長国連邦",
        "しゅちょうこくれんぽう"
      ]
    ],
    "difficulty": "advanced",
    "hues": [
      "red",
      "green"
    ],
    "pinColors": [
      {
        "hex": "#FF0000",
        "rgb": {
          "r": 255,
          "g": 0,
          "b": 0
        },
        "hue": "red"
      },
      {
        "hex": "#00732F",
        "rgb": {
          "r": 0,
          "g": 115,
          "b": 47
        },
        "hue": "green"
      }
    ]
  },
  {
    "code": "il",
    "name": "イスラエル",
    "kana": "イスラエル",
    "ruby": [
      "イスラエル"
    ],
    "difficulty": "intermediate",
    "hues": [
      "blue"
    ],
    "pinColors": [
      {
        "hex": "#0038B8",
        "rgb": {
          "r": 0,
          "g": 56,
          "b": 184
        },
        "hue": "blue"
      }
    ]
  },
  {
    "code": "ir",
    "name": "イラン",
    "kana": "イラン",
    "ruby": [
      "イラン"
    ],
    "difficulty": "intermediate",
    "hues": [
      "green",
      "red"
    ],
    "pinColors": [
      {
        "hex": "#239F40",
        "rgb": {
          "r": 35,
          "g": 159,
          "b": 64
        },
        "hue": "green"
      },
      {
        "hex": "#DA0000",
        "rgb": {
          "r": 218,
          "g": 0,
          "b": 0
        },
        "hue": "red"
      }
    ]
  },
  {
    "code": "eg",
    "name": "エジプト",
    "kana": "エジプト",
    "ruby": [
      "エジプト"
    ],
    "difficulty": "intermediate",
    "hues": [
      "red"
    ],
    "pinColors": [
      {
        "hex": "#CE1126",
        "rgb": {
          "r": 206,
          "g": 17,
          "b": 38
        },
        "hue": "red"
      }
    ]
  },
  {
    "code": "za",
    "name": "南アフリカ",
    "kana": "みなみあふりか",
    "ruby": [
      [
        "南",
        "みなみ"
      ],
      "アフリカ"
    ],
    "difficulty": "intermediate",
    "hues": [
      "green",
      "red",
      "blue"
    ],
    "pinColors": [
      {
        "hex": "#007847",
        "rgb": {
          "r": 0,
          "g": 120,
          "b": 71
        },
        "hue": "green"
      },
      {
        "hex": "#E1392D",
        "rgb": {
          "r": 225,
          "g": 57,
          "b": 45
        },
        "hue": "red"
      },
      {
        "hex": "#000C8A",
        "rgb": {
          "r": 0,
          "g": 12,
          "b": 138
        },
        "hue": "blue"
      }
    ]
  },
  {
    "code": "ke",
    "name": "ケニア",
    "kana": "ケニア",
    "ruby": [
      "ケニア"
    ],
    "difficulty": "intermediate",
    "hues": [
      "red",
      "green"
    ],
    "pinColors": [
      {
        "hex": "#BB0000",
        "rgb": {
          "r": 187,
          "g": 0,
          "b": 0
        },
        "hue": "red"
      },
      {
        "hex": "#006600",
        "rgb": {
          "r": 0,
          "g": 102,
          "b": 0
        },
        "hue": "green"
      }
    ]
  },
  {
    "code": "ng",
    "name": "ナイジェリア",
    "kana": "ナイジェリア",
    "ruby": [
      "ナイジェリア"
    ],
    "difficulty": "intermediate",
    "hues": [
      "green"
    ],
    "pinColors": [
      {
        "hex": "#008753",
        "rgb": {
          "r": 0,
          "g": 135,
          "b": 83
        },
        "hue": "green"
      }
    ]
  },
  {
    "code": "gh",
    "name": "ガーナ",
    "kana": "ガーナ",
    "ruby": [
      "ガーナ"
    ],
    "difficulty": "intermediate",
    "hues": [
      "red",
      "yellow",
      "green"
    ],
    "pinColors": [
      {
        "hex": "#CE1126",
        "rgb": {
          "r": 206,
          "g": 17,
          "b": 38
        },
        "hue": "red"
      },
      {
        "hex": "#FCD116",
        "rgb": {
          "r": 252,
          "g": 209,
          "b": 22
        },
        "hue": "yellow"
      },
      {
        "hex": "#006B3F",
        "rgb": {
          "r": 0,
          "g": 107,
          "b": 63
        },
        "hue": "green"
      }
    ]
  },
  {
    "code": "ma",
    "name": "モロッコ",
    "kana": "モロッコ",
    "ruby": [
      "モロッコ"
    ],
    "difficulty": "advanced",
    "hues": [
      "red"
    ],
    "pinColors": [
      {
        "hex": "#C1272D",
        "rgb": {
          "r": 193,
          "g": 39,
          "b": 45
        },
        "hue": "red"
      }
    ]
  },
  {
    "code": "dz",
    "name": "アルジェリア",
    "kana": "アルジェリア",
    "ruby": [
      "アルジェリア"
    ],
    "difficulty": "advanced",
    "hues": [
      "green",
      "red"
    ],
    "pinColors": [
      {
        "hex": "#006233",
        "rgb": {
          "r": 0,
          "g": 98,
          "b": 51
        },
        "hue": "green"
      },
      {
        "hex": "#D21034",
        "rgb": {
          "r": 210,
          "g": 16,
          "b": 52
        },
        "hue": "red"
      }
    ]
  },
  {
    "code": "tn",
    "name": "チュニジア",
    "kana": "チュニジア",
    "ruby": [
      "チュニジア"
    ],
    "difficulty": "advanced",
    "hues": [
      "red"
    ],
    "pinColors": [
      {
        "hex": "#E70013",
        "rgb": {
          "r": 231,
          "g": 0,
          "b": 19
        },
        "hue": "red"
      }
    ]
  },
  {
    "code": "et",
    "name": "エチオピア",
    "kana": "エチオピア",
    "ruby": [
      "エチオピア"
    ],
    "difficulty": "advanced",
    "hues": [
      "green",
      "yellow",
      "red"
    ],
    "pinColors": [
      {
        "hex": "#298C08",
        "rgb": {
          "r": 41,
          "g": 140,
          "b": 8
        },
        "hue": "green"
      },
      {
        "hex": "#FFC621",
        "rgb": {
          "r": 255,
          "g": 198,
          "b": 33
        },
        "hue": "yellow"
      },
      {
        "hex": "#EF2118",
        "rgb": {
          "r": 239,
          "g": 33,
          "b": 24
        },
        "hue": "red"
      }
    ]
  },
  {
    "code": "cm",
    "name": "カメルーン",
    "kana": "カメルーン",
    "ruby": [
      "カメルーン"
    ],
    "difficulty": "advanced",
    "hues": [
      "cyan",
      "red",
      "yellow"
    ],
    "pinColors": [
      {
        "hex": "#007A5E",
        "rgb": {
          "r": 0,
          "g": 122,
          "b": 94
        },
        "hue": "cyan"
      },
      {
        "hex": "#CE1126",
        "rgb": {
          "r": 206,
          "g": 17,
          "b": 38
        },
        "hue": "red"
      },
      {
        "hex": "#FCD116",
        "rgb": {
          "r": 252,
          "g": 209,
          "b": 22
        },
        "hue": "yellow"
      }
    ]
  },
  {
    "code": "sn",
    "name": "セネガル",
    "kana": "セネガル",
    "ruby": [
      "セネガル"
    ],
    "difficulty": "advanced",
    "hues": [
      "green",
      "red"
    ],
    "pinColors": [
      {
        "hex": "#0B7226",
        "rgb": {
          "r": 11,
          "g": 114,
          "b": 38
        },
        "hue": "green"
      },
      {
        "hex": "#BC0000",
        "rgb": {
          "r": 188,
          "g": 0,
          "b": 0
        },
        "hue": "red"
      }
    ]
  },
  {
    "code": "gb",
    "name": "イギリス",
    "kana": "イギリス",
    "ruby": [
      "イギリス"
    ],
    "difficulty": "beginner",
    "hues": [
      "blue",
      "red"
    ],
    "pinColors": [
      {
        "hex": "#012169",
        "rgb": {
          "r": 1,
          "g": 33,
          "b": 105
        },
        "hue": "blue"
      },
      {
        "hex": "#C8102E",
        "rgb": {
          "r": 200,
          "g": 16,
          "b": 46
        },
        "hue": "red"
      }
    ]
  },
  {
    "code": "pt",
    "name": "ポルトガル",
    "kana": "ポルトガル",
    "ruby": [
      "ポルトガル"
    ],
    "difficulty": "intermediate",
    "hues": [
      "green",
      "red"
    ],
    "pinColors": [
      {
        "hex": "#006600",
        "rgb": {
          "r": 0,
          "g": 102,
          "b": 0
        },
        "hue": "green"
      },
      {
        "hex": "#FF0000",
        "rgb": {
          "r": 255,
          "g": 0,
          "b": 0
        },
        "hue": "red"
      }
    ]
  },
  {
    "code": "cz",
    "name": "チェコ",
    "kana": "チェコ",
    "ruby": [
      "チェコ"
    ],
    "difficulty": "intermediate",
    "hues": [
      "blue",
      "red"
    ],
    "pinColors": [
      {
        "hex": "#11457E",
        "rgb": {
          "r": 17,
          "g": 69,
          "b": 126
        },
        "hue": "blue"
      },
      {
        "hex": "#D7141A",
        "rgb": {
          "r": 215,
          "g": 20,
          "b": 26
        },
        "hue": "red"
      }
    ]
  },
  {
    "code": "is",
    "name": "アイスランド",
    "kana": "アイスランド",
    "ruby": [
      "アイスランド"
    ],
    "difficulty": "intermediate",
    "hues": [
      "blue",
      "red"
    ],
    "pinColors": [
      {
        "hex": "#003897",
        "rgb": {
          "r": 0,
          "g": 56,
          "b": 151
        },
        "hue": "blue"
      },
      {
        "hex": "#D72828",
        "rgb": {
          "r": 215,
          "g": 40,
          "b": 40
        },
        "hue": "red"
      }
    ]
  },
  {
    "code": "gr",
    "name": "ギリシャ",
    "kana": "ギリシャ",
    "ruby": [
      "ギリシャ"
    ],
    "difficulty": "intermediate",
    "hues": [
      "blue"
    ],
    "pinColors": [
      {
        "hex": "#0D5EAF",
        "rgb": {
          "r": 13,
          "g": 94,
          "b": 175
        },
        "hue": "blue"
      }
    ]
  },
  {
    "code": "hr",
    "name": "クロアチア",
    "kana": "クロアチア",
    "ruby": [
      "クロアチア"
    ],
    "difficulty": "advanced",
    "hues": [
      "red",
      "blue"
    ],
    "pinColors": [
      {
        "hex": "#FF0000",
        "rgb": {
          "r": 255,
          "g": 0,
          "b": 0
        },
        "hue": "red"
      },
      {
        "hex": "#171796",
        "rgb": {
          "r": 23,
          "g": 23,
          "b": 150
        },
        "hue": "blue"
      }
    ]
  },
  {
    "code": "rs",
    "name": "セルビア",
    "kana": "セルビア",
    "ruby": [
      "セルビア"
    ],
    "difficulty": "advanced",
    "hues": [
      "red",
      "blue"
    ],
    "pinColors": [
      {
        "hex": "#C6363C",
        "rgb": {
          "r": 198,
          "g": 54,
          "b": 60
        },
        "hue": "red"
      },
      {
        "hex": "#0C4076",
        "rgb": {
          "r": 12,
          "g": 64,
          "b": 118
        },
        "hue": "blue"
      }
    ]
  },
  {
    "code": "bg",
    "name": "ブルガリア",
    "kana": "ブルガリア",
    "ruby": [
      "ブルガリア"
    ],
    "difficulty": "advanced",
    "hues": [
      "green",
      "red"
    ],
    "pinColors": [
      {
        "hex": "#00966E",
        "rgb": {
          "r": 0,
          "g": 150,
          "b": 110
        },
        "hue": "green"
      },
      {
        "hex": "#D62612",
        "rgb": {
          "r": 214,
          "g": 38,
          "b": 18
        },
        "hue": "red"
      }
    ]
  },
  {
    "code": "sk",
    "name": "スロバキア",
    "kana": "スロバキア",
    "ruby": [
      "スロバキア"
    ],
    "difficulty": "advanced",
    "hues": [
      "red",
      "blue"
    ],
    "pinColors": [
      {
        "hex": "#EE1C25",
        "rgb": {
          "r": 238,
          "g": 28,
          "b": 37
        },
        "hue": "red"
      },
      {
        "hex": "#0B4EA2",
        "rgb": {
          "r": 11,
          "g": 78,
          "b": 162
        },
        "hue": "blue"
      }
    ]
  },
  {
    "code": "ee",
    "name": "エストニア",
    "kana": "エストニア",
    "ruby": [
      "エストニア"
    ],
    "difficulty": "advanced",
    "hues": [
      "blue"
    ],
    "pinColors": [
      {
        "hex": "#1791FF",
        "rgb": {
          "r": 23,
          "g": 145,
          "b": 255
        },
        "hue": "blue"
      }
    ]
  },
  {
    "code": "lv",
    "name": "ラトビア",
    "kana": "ラトビア",
    "ruby": [
      "ラトビア"
    ],
    "difficulty": "advanced",
    "hues": [
      "red"
    ],
    "pinColors": [
      {
        "hex": "#981E32",
        "rgb": {
          "r": 152,
          "g": 30,
          "b": 50
        },
        "hue": "red"
      }
    ]
  },
  {
    "code": "lt",
    "name": "リトアニア",
    "kana": "リトアニア",
    "ruby": [
      "リトアニア"
    ],
    "difficulty": "advanced",
    "hues": [
      "yellow",
      "green",
      "red"
    ],
    "pinColors": [
      {
        "hex": "#FDB913",
        "rgb": {
          "r": 253,
          "g": 185,
          "b": 19
        },
        "hue": "yellow"
      },
      {
        "hex": "#006A44",
        "rgb": {
          "r": 0,
          "g": 106,
          "b": 68
        },
        "hue": "green"
      },
      {
        "hex": "#C1272D",
        "rgb": {
          "r": 193,
          "g": 39,
          "b": 45
        },
        "hue": "red"
      }
    ]
  },
  {
    "code": "us",
    "name": "アメリカ合衆国",
    "kana": "あめりかがっしゅうこく",
    "ruby": [
      "アメリカ",
      [
        "合衆国",
        "がっしゅうこく"
      ]
    ],
    "difficulty": "beginner",
    "hues": [
      "blue",
      "red"
    ],
    "pinColors": [
      {
        "hex": "#192F5D",
        "rgb": {
          "r": 25,
          "g": 47,
          "b": 93
        },
        "hue": "blue"
      },
      {
        "hex": "#BD3D44",
        "rgb": {
          "r": 189,
          "g": 61,
          "b": 68
        },
        "hue": "red"
      }
    ]
  },
  {
    "code": "mx",
    "name": "メキシコ",
    "kana": "メキシコ",
    "ruby": [
      "メキシコ"
    ],
    "difficulty": "beginner",
    "hues": [
      "green",
      "red"
    ],
    "pinColors": [
      {
        "hex": "#006847",
        "rgb": {
          "r": 0,
          "g": 104,
          "b": 71
        },
        "hue": "green"
      },
      {
        "hex": "#CE1126",
        "rgb": {
          "r": 206,
          "g": 17,
          "b": 38
        },
        "hue": "red"
      }
    ]
  },
  {
    "code": "cl",
    "name": "チリ",
    "kana": "チリ",
    "ruby": [
      "チリ"
    ],
    "difficulty": "intermediate",
    "hues": [
      "blue",
      "red"
    ],
    "pinColors": [
      {
        "hex": "#0039A6",
        "rgb": {
          "r": 0,
          "g": 57,
          "b": 166
        },
        "hue": "blue"
      },
      {
        "hex": "#D52B1E",
        "rgb": {
          "r": 213,
          "g": 43,
          "b": 30
        },
        "hue": "red"
      }
    ]
  },
  {
    "code": "pe",
    "name": "ペルー",
    "kana": "ペルー",
    "ruby": [
      "ペルー"
    ],
    "difficulty": "intermediate",
    "hues": [
      "red"
    ],
    "pinColors": [
      {
        "hex": "#D91023",
        "rgb": {
          "r": 217,
          "g": 16,
          "b": 35
        },
        "hue": "red"
      }
    ]
  },
  {
    "code": "ve",
    "name": "ベネズエラ",
    "kana": "ベネズエラ",
    "ruby": [
      "ベネズエラ"
    ],
    "difficulty": "advanced",
    "hues": [
      "yellow",
      "blue",
      "red"
    ],
    "pinColors": [
      {
        "hex": "#FFCC00",
        "rgb": {
          "r": 255,
          "g": 204,
          "b": 0
        },
        "hue": "yellow"
      },
      {
        "hex": "#00247D",
        "rgb": {
          "r": 0,
          "g": 36,
          "b": 125
        },
        "hue": "blue"
      },
      {
        "hex": "#CF142B",
        "rgb": {
          "r": 207,
          "g": 20,
          "b": 43
        },
        "hue": "red"
      }
    ]
  },
  {
    "code": "uy",
    "name": "ウルグアイ",
    "kana": "ウルグアイ",
    "ruby": [
      "ウルグアイ"
    ],
    "difficulty": "advanced",
    "hues": [
      "blue"
    ],
    "pinColors": [
      {
        "hex": "#0038A8",
        "rgb": {
          "r": 0,
          "g": 56,
          "b": 168
        },
        "hue": "blue"
      }
    ]
  },
  {
    "code": "ec",
    "name": "エクアドル",
    "kana": "エクアドル",
    "ruby": [
      "エクアドル"
    ],
    "difficulty": "advanced",
    "hues": [
      "blue",
      "red"
    ],
    "pinColors": [
      {
        "hex": "#00148E",
        "rgb": {
          "r": 0,
          "g": 20,
          "b": 142
        },
        "hue": "blue"
      },
      {
        "hex": "#DA0010",
        "rgb": {
          "r": 218,
          "g": 0,
          "b": 16
        },
        "hue": "red"
      }
    ]
  },
  {
    "code": "bo",
    "name": "ボリビア",
    "kana": "ボリビア",
    "ruby": [
      "ボリビア"
    ],
    "difficulty": "advanced",
    "hues": [
      "red",
      "green"
    ],
    "pinColors": [
      {
        "hex": "#D52B1E",
        "rgb": {
          "r": 213,
          "g": 43,
          "b": 30
        },
        "hue": "red"
      },
      {
        "hex": "#007934",
        "rgb": {
          "r": 0,
          "g": 121,
          "b": 52
        },
        "hue": "green"
      }
    ]
  },
  {
    "code": "cu",
    "name": "キューバ",
    "kana": "キューバ",
    "ruby": [
      "キューバ"
    ],
    "difficulty": "intermediate",
    "hues": [
      "blue",
      "red"
    ],
    "pinColors": [
      {
        "hex": "#002A8F",
        "rgb": {
          "r": 0,
          "g": 42,
          "b": 143
        },
        "hue": "blue"
      },
      {
        "hex": "#CB1515",
        "rgb": {
          "r": 203,
          "g": 21,
          "b": 21
        },
        "hue": "red"
      }
    ]
  },
  {
    "code": "jm",
    "name": "ジャマイカ",
    "kana": "ジャマイカ",
    "ruby": [
      "ジャマイカ"
    ],
    "difficulty": "intermediate",
    "hues": [
      "yellow",
      "green"
    ],
    "pinColors": [
      {
        "hex": "#FFCC00",
        "rgb": {
          "r": 255,
          "g": 204,
          "b": 0
        },
        "hue": "yellow"
      },
      {
        "hex": "#009900",
        "rgb": {
          "r": 0,
          "g": 153,
          "b": 0
        },
        "hue": "green"
      }
    ]
  },
  {
    "code": "au",
    "name": "オーストラリア",
    "kana": "オーストラリア",
    "ruby": [
      "オーストラリア"
    ],
    "difficulty": "beginner",
    "hues": [
      "blue",
      "red"
    ],
    "pinColors": [
      {
        "hex": "#00008B",
        "rgb": {
          "r": 0,
          "g": 0,
          "b": 139
        },
        "hue": "blue"
      },
      {
        "hex": "#FF0000",
        "rgb": {
          "r": 255,
          "g": 0,
          "b": 0
        },
        "hue": "red"
      }
    ]
  },
  {
    "code": "nz",
    "name": "ニュージーランド",
    "kana": "ニュージーランド",
    "ruby": [
      "ニュージーランド"
    ],
    "difficulty": "intermediate",
    "hues": [
      "red",
      "blue"
    ],
    "pinColors": [
      {
        "hex": "#C8102E",
        "rgb": {
          "r": 200,
          "g": 16,
          "b": 46
        },
        "hue": "red"
      },
      {
        "hex": "#00247D",
        "rgb": {
          "r": 0,
          "g": 36,
          "b": 125
        },
        "hue": "blue"
      }
    ]
  },
  {
    "code": "fj",
    "name": "フィジー",
    "kana": "フィジー",
    "ruby": [
      "フィジー"
    ],
    "difficulty": "advanced",
    "hues": [
      "red",
      "cyan"
    ],
    "pinColors": [
      {
        "hex": "#C8102E",
        "rgb": {
          "r": 200,
          "g": 16,
          "b": 46
        },
        "hue": "red"
      },
      {
        "hex": "#68BFE5",
        "rgb": {
          "r": 104,
          "g": 191,
          "b": 229
        },
        "hue": "cyan"
      }
    ]
  },
  {
    "code": "pg",
    "name": "パプアニューギニア",
    "kana": "パプアニューギニア",
    "ruby": [
      "パプアニューギニア"
    ],
    "difficulty": "advanced",
    "hues": [
      "red",
      "yellow"
    ],
    "pinColors": [
      {
        "hex": "#FF0000",
        "rgb": {
          "r": 255,
          "g": 0,
          "b": 0
        },
        "hue": "red"
      },
      {
        "hex": "#FFCC00",
        "rgb": {
          "r": 255,
          "g": 204,
          "b": 0
        },
        "hue": "yellow"
      }
    ]
  },
  {
    "code": "np",
    "name": "ネパール",
    "kana": "ネパール",
    "ruby": [
      "ネパール"
    ],
    "difficulty": "advanced",
    "hues": [
      "red"
    ],
    "pinColors": [
      {
        "hex": "#CE0000",
        "rgb": {
          "r": 206,
          "g": 0,
          "b": 0
        },
        "hue": "red"
      }
    ]
  }
];

  const dataCache = new Map();

  function getLocalFlagUrl(code) {
    const cc = String(code).toLowerCase();
    return `assets/flags/${cc}.svg`;
  }

  function getFlagSvgUrls(code) {
    const cc = String(code).toLowerCase();
    return [
      getLocalFlagUrl(cc),
      `https://cdn.jsdelivr.net/npm/flag-icons@7.6.0/flags/4x3/${cc}.svg`,
      `https://flagcdn.com/${cc}.svg`,
    ];
  }

  function svgTextToImage(svgText) {
    return new Promise((resolve, reject) => {
      const blob = new Blob([svgText], { type: "image/svg+xml;charset=utf-8" });
      const objectUrl = URL.createObjectURL(blob);
      const img = new Image();

      img.onload = () => {
        URL.revokeObjectURL(objectUrl);
        resolve(img);
      };
      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        reject(new Error("Failed to decode SVG image"));
      };
      img.src = objectUrl;
    });
  }

  async function fetchAndDecodeFlag(code) {
    const urls = getFlagSvgUrls(code);
    let lastError = null;

    for (const url of urls) {
      try {
        const isExternal = /^https?:\/\//i.test(url);
        const res = isExternal ? await fetch(url, { mode: "cors" }) : await fetch(url);
        if (!res.ok) {
          throw new Error(`HTTP ${res.status} for ${url}`);
        }
        const svgText = await res.text();
        const img = await svgTextToImage(svgText);
        return { img, svgText };
      } catch (err) {
        lastError = err;
      }
    }

    throw lastError || new Error(`Failed to load flag SVG: ${code}`);
  }

  function loadFlagSvgData(code) {
    const cc = String(code).toLowerCase();
    if (dataCache.has(cc)) {
      return dataCache.get(cc);
    }

    const promise = fetchAndDecodeFlag(cc).catch((err) => {
      dataCache.delete(cc);
      throw err;
    });
    dataCache.set(cc, promise);
    return promise;
  }

  function loadFlagSvgImage(code) {
    return loadFlagSvgData(code).then((d) => d.img);
  }

  function countryCodeToEmoji(code) {
    const cc = String(code || "").trim().toUpperCase();
    if (!/^[A-Z]{2}$/.test(cc)) return "🏳️";
    return String.fromCodePoint(
      0x1f1e6 + cc.charCodeAt(0) - 65,
      0x1f1e6 + cc.charCodeAt(1) - 65
    );
  }

  const NAMED_COLORS = {
    black: [0, 0, 0],
    white: [255, 255, 255],
    red: [255, 0, 0],
    green: [0, 128, 0],
    blue: [0, 0, 255],
    yellow: [255, 255, 0],
    gold: [255, 215, 0],
    orange: [255, 165, 0],
    purple: [128, 0, 128],
    cyan: [0, 255, 255],
    aqua: [0, 255, 255],
    lime: [0, 255, 0],
    navy: [0, 0, 128],
    maroon: [128, 0, 0],
    olive: [128, 128, 0],
    teal: [0, 128, 128],
    silver: [192, 192, 192],
    gray: [128, 128, 128],
    grey: [128, 128, 128],
    fuchsia: [255, 0, 255],
    crimson: [220, 20, 60],
    darkred: [139, 0, 0],
    darkgreen: [0, 100, 0],
    darkblue: [0, 0, 139],
  };

  function parseCssColor(raw) {
    if (!raw) return null;
    const s = String(raw).trim().toLowerCase();
    if (!s || s === "none" || s === "transparent" || s === "currentcolor" || s.startsWith("url(")) {
      return null;
    }
    if (/^#[0-9a-f]{6}$/.test(s)) {
      return {
        r: parseInt(s.slice(1, 3), 16),
        g: parseInt(s.slice(3, 5), 16),
        b: parseInt(s.slice(5, 7), 16),
      };
    }
    if (/^#[0-9a-f]{3}$/.test(s)) {
      return {
        r: parseInt(s[1] + s[1], 16),
        g: parseInt(s[2] + s[2], 16),
        b: parseInt(s[3] + s[3], 16),
      };
    }
    const rgbMatch = s.match(/^rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)$/);
    if (rgbMatch) {
      return {
        r: Math.min(255, Math.max(0, Number(rgbMatch[1]))),
        g: Math.min(255, Math.max(0, Number(rgbMatch[2]))),
        b: Math.min(255, Math.max(0, Number(rgbMatch[3]))),
      };
    }
    const named = NAMED_COLORS[s];
    if (named) {
      return { r: named[0], g: named[1], b: named[2] };
    }
    return null;
  }

  function rgbToHexStr(rgb) {
    const h = (n) => Math.min(255, Math.max(0, Math.round(n))).toString(16).padStart(2, "0");
    return `#${h(rgb.r)}${h(rgb.g)}${h(rgb.b)}`;
  }

  function recolorFlagSvg(svgText, targetRgb, guessRgb) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(svgText, "image/svg+xml");
    const svgRoot = doc.documentElement;
    if (!svgRoot || svgRoot.tagName.toLowerCase() !== "svg") {
      return { svgText, replacedCount: 0, minDist: Infinity };
    }

    const colorDist = (a, b) => Math.hypot(a.r - b.r, a.g - b.g, a.b - b.b);
    const props = ["fill", "stroke", "stop-color"];
    let minDist = Infinity;
    let bestRgb = null;

    const elements = [svgRoot, ...svgRoot.querySelectorAll("*")];
    for (const el of elements) {
      for (const prop of props) {
        const parsedAttr = parseCssColor(el.getAttribute(prop));
        if (parsedAttr) {
          const d = colorDist(parsedAttr, targetRgb);
          if (d < minDist) {
            minDist = d;
            bestRgb = parsedAttr;
          }
        }
      }
      const styleAttr = el.getAttribute("style");
      if (styleAttr) {
        for (const decl of styleAttr.split(";")) {
          const colon = decl.indexOf(":");
          if (colon < 0) continue;
          const k = decl.slice(0, colon).trim().toLowerCase();
          if (!props.includes(k)) continue;
          const v = decl.slice(colon + 1).trim();
          const parsedStyle = parseCssColor(v);
          if (parsedStyle) {
            const d = colorDist(parsedStyle, targetRgb);
            if (d < minDist) {
              minDist = d;
              bestRgb = parsedStyle;
            }
          }
        }
      }
    }

    if (!bestRgb || minDist > 42) {
      return { svgText, replacedCount: 0, minDist };
    }

    const guessHex = rgbToHexStr(guessRgb);
    const shouldReplace = (c) =>
      colorDist(c, bestRgb) <= 10 || colorDist(c, targetRgb) <= 18;
    let replacedCount = 0;

    for (const el of elements) {
      for (const prop of props) {
        const parsedAttr = parseCssColor(el.getAttribute(prop));
        if (parsedAttr && shouldReplace(parsedAttr)) {
          el.setAttribute(prop, guessHex);
          replacedCount++;
        }
      }
      const styleAttr = el.getAttribute("style");
      if (styleAttr) {
        let modified = false;
        const nextDecls = styleAttr.split(";").map((decl) => {
          const colon = decl.indexOf(":");
          if (colon < 0) return decl;
          const k = decl.slice(0, colon).trim().toLowerCase();
          if (!props.includes(k)) return decl;
          const v = decl.slice(colon + 1).trim();
          const parsedStyle = parseCssColor(v);
          if (parsedStyle && shouldReplace(parsedStyle)) {
            modified = true;
            replacedCount++;
            return `${decl.slice(0, colon)}: ${guessHex}`;
          }
          return decl;
        });
        if (modified) {
          el.setAttribute("style", nextDecls.join(";"));
        }
      }
    }

    const serialized = new XMLSerializer().serializeToString(svgRoot);
    return { svgText: serialized, replacedCount, minDist };
  }

  function rgbToOklab(r, g, b) {
    const toLinear = (c) => {
      const v = c / 255;
      return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    };
    const lr = toLinear(r);
    const lg = toLinear(g);
    const lb = toLinear(b);

    const l = Math.cbrt(
      0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb
    );
    const m = Math.cbrt(
      0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb
    );
    const s = Math.cbrt(
      0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb
    );

    return {
      L: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
      a: 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
      b: 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
    };
  }

  function isValidTargetColor(r, g, b) {
    const lab = rgbToOklab(r, g, b);
    const C = Math.hypot(lab.a, lab.b);
    return C >= 0.065 && lab.L >= 0.15 && lab.L <= 0.90;
  }

  function isValidPinColor(r, g, b) {
    return isValidTargetColor(r, g, b);
  }

  function classifyHue(r, g, b) {
    const rn = r / 255;
    const gn = g / 255;
    const bn = b / 255;
    const mx = Math.max(rn, gn, bn);
    const mn = Math.min(rn, gn, bn);
    const df = mx - mn;

    let h = 0;
    if (df !== 0) {
      if (mx === rn) {
        h = (60 * ((gn - bn) / df) + 360) % 360;
      } else if (mx === gn) {
        h = (60 * ((bn - rn) / df) + 120) % 360;
      } else {
        h = (60 * ((rn - gn) / df) + 240) % 360;
      }
    }

    if (h < 15 || h >= 345) return "red";
    if (h < 40) return "orange";
    if (h < 70) return "yellow";
    if (h < 165) return "green";
    if (h < 205) return "cyan";
    if (h < 260) return "blue";
    return "purple";
  }

  const DIFFICULTY_ORDER = ["beginner", "intermediate", "advanced"];

  function srgbToLinear(u) {
    const x = u / 255;
    return x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
  }

  function rgbToLab(r, g, b) {
    const lr = srgbToLinear(r);
    const lg = srgbToLinear(g);
    const lb = srgbToLinear(b);
    const x = (0.4124564 * lr + 0.3575761 * lg + 0.1804375 * lb) / 0.95047;
    const y = (0.2126729 * lr + 0.7151522 * lg + 0.0721750 * lb) / 1.00000;
    const z = (0.0193339 * lr + 0.1191920 * lg + 0.9503041 * lb) / 1.08883;
    const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
    const fx = f(x);
    const fy = f(y);
    const fz = f(z);
    return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
  }

  function ciede2000(lab1, lab2) {
    const [L1, a1, b1] = lab1;
    const [L2, a2, b2] = lab2;
    const avgL = (L1 + L2) / 2;
    const C1 = Math.hypot(a1, b1);
    const C2 = Math.hypot(a2, b2);
    const avgC = (C1 + C2) / 2;
    const powC7 = Math.pow(avgC, 7);
    const G = 0.5 * (1 - Math.sqrt(powC7 / (powC7 + 6103515625)));
    const a1p = (1 + G) * a1;
    const a2p = (1 + G) * a2;
    const C1p = Math.hypot(a1p, b1);
    const C2p = Math.hypot(a2p, b2);
    const avgCp = (C1p + C2p) / 2;
    const hueDeg = (a, b) => {
      if (a === 0 && b === 0) return 0;
      const h = (Math.atan2(b, a) * 180) / Math.PI;
      return h < 0 ? h + 360 : h;
    };
    const h1p = hueDeg(a1p, b1);
    const h2p = hueDeg(a2p, b2);
    const dLp = L2 - L1;
    const dCp = C2p - C1p;
    let dhp = 0;
    if (C1p * C2p !== 0) {
      const dh = h2p - h1p;
      if (Math.abs(dh) <= 180) dhp = dh;
      else if (dh > 180) dhp = dh - 360;
      else dhp = dh + 360;
    }
    const dHp =
      2 * Math.sqrt(C1p * C2p) * Math.sin(((dhp / 2) * Math.PI) / 180);
    let avgHp = h1p + h2p;
    if (C1p * C2p !== 0) {
      if (Math.abs(h1p - h2p) <= 180) avgHp = (h1p + h2p) / 2;
      else if (h1p + h2p < 360) avgHp = (h1p + h2p + 360) / 2;
      else avgHp = (h1p + h2p - 360) / 2;
    }
    const rad = (deg) => (deg * Math.PI) / 180;
    const T =
      1 -
      0.17 * Math.cos(rad(avgHp - 30)) +
      0.24 * Math.cos(rad(2 * avgHp)) +
      0.32 * Math.cos(rad(3 * avgHp + 6)) -
      0.20 * Math.cos(rad(4 * avgHp - 63));
    const dL50 = avgL - 50;
    const SL = 1 + (0.015 * dL50 * dL50) / Math.sqrt(20 + dL50 * dL50);
    const SC = 1 + 0.045 * avgCp;
    const SH = 1 + 0.015 * avgCp * T;
    const dTheta = 30 * Math.exp(-Math.pow((avgHp - 275) / 25, 2));
    const powCp7 = Math.pow(avgCp, 7);
    const RC = 2 * Math.sqrt(powCp7 / (powCp7 + 6103515625));
    const RT = -RC * Math.sin(rad(2 * dTheta));
    return Math.sqrt(
      Math.pow(dLp / SL, 2) +
        Math.pow(dCp / SC, 2) +
        Math.pow(dHp / SH, 2) +
        RT * (dCp / SC) * (dHp / SH)
    );
  }

  function oklabDeltaE(rgb1, rgb2) {
    const o1 = rgbToOklab(rgb1.r, rgb1.g, rgb1.b);
    const o2 = rgbToOklab(rgb2.r, rgb2.g, rgb2.b);
    return Math.hypot(o1.L - o2.L, o1.a - o2.a, o1.b - o2.b);
  }

  function isHueConcentrated(labList) {
    const hues = [];
    for (const lab of Array.isArray(labList) ? labList : []) {
      if (!Array.isArray(lab) || lab.length < 3) continue;
      if (Math.hypot(lab[1], lab[2]) >= 15) {
        const h = ((Math.atan2(lab[2], lab[1]) * 180) / Math.PI + 360) % 360;
        hues.push(h);
      }
    }
    if (hues.length < 8) return false;
    hues.sort((x, y) => x - y);
    const ext = hues.concat(hues.map((h) => h + 360));
    let j = 0;
    for (let i = 0; i < hues.length; i++) {
      while (j < ext.length && ext[j] - ext[i] <= 45) j++;
      if (j - i >= 8) return true;
    }
    return false;
  }

  function findValidPin(
    imageData,
    w,
    h,
    preferredHue = null,
    rng = Math.random,
    excludedHues = null,
    preferredRgb = null
  ) {
    const rand = typeof rng === "function" ? rng : Math.random;
    const data = imageData.data;
    const margin = 24;
    const step = 10;
    const radii = [10, 5, 2];

    for (const radius of radii) {
      const buckets = new Map();

      for (let py = margin; py <= h - margin; py += step) {
        for (let px = margin; px <= w - margin; px += step) {
          const idx = (py * w + px) * 4;
          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];
          const a = data[idx + 3];

          if (a !== 255 || !isValidTargetColor(r, g, b)) continue;

          let uniform = true;
          for (let dy = -radius; dy <= radius; dy += 2) {
            const ny = py + dy;
            if (ny < 0 || ny >= h) {
              uniform = false;
              break;
            }
            for (let dx = -radius; dx <= radius; dx += 2) {
              const nx = px + dx;
              if (nx < 0 || nx >= w) {
                uniform = false;
                break;
              }
              const nIdx = (ny * w + nx) * 4;
              if (
                data[nIdx + 3] !== 255 ||
                Math.abs(data[nIdx] - r) > 4 ||
                Math.abs(data[nIdx + 1] - g) > 4 ||
                Math.abs(data[nIdx + 2] - b) > 4
              ) {
                uniform = false;
                break;
              }
            }
            if (!uniform) break;
          }

          if (!uniform) continue;

          const key = `${Math.round(r / 20)},${Math.round(g / 20)},${Math.round(b / 20)}`;
          if (!buckets.has(key)) {
            buckets.set(key, []);
          }
          buckets.get(key).push({ px, py, r, g, b });
        }
      }

      if (buckets.size > 0) {
        const allBuckets = Array.from(buckets.values());
        let totalValidPoints = 0;
        for (const bkt of allBuckets) {
          totalValidPoints += bkt.length;
        }
        const minPoints = Math.max(10, Math.floor(totalValidPoints * 0.03));
        const significantBuckets = allBuckets.filter(
          (bkt) => bkt.length >= minPoints
        );
        const candidateBuckets =
          significantBuckets.length > 0 ? significantBuckets : allBuckets;

        let pool = candidateBuckets;
        if (preferredRgb) {
          const rgbMatched = candidateBuckets.filter((bkt) => {
            const sample = bkt[0];
            return (
              Math.hypot(
                sample.r - preferredRgb.r,
                sample.g - preferredRgb.g,
                sample.b - preferredRgb.b
              ) <= 28
            );
          });
          if (rgbMatched.length > 0) {
            pool = rgbMatched;
          }
        }
        if (pool === candidateBuckets && preferredHue) {
          const matching = candidateBuckets.filter((bkt) => {
            const sample = bkt[0];
            return classifyHue(sample.r, sample.g, sample.b) === preferredHue;
          });
          if (matching.length > 0) {
            pool = matching;
          }
        } else if (excludedHues) {
          const excludedSet = new Set(excludedHues);
          if (excludedSet.size > 0) {
            const nonExcluded = candidateBuckets.filter((bkt) => {
              const sample = bkt[0];
              return !excludedSet.has(classifyHue(sample.r, sample.g, sample.b));
            });
            if (nonExcluded.length > 0) {
              pool = nonExcluded;
            }
          }
        }

        const chosenBucket = pool[Math.floor(rand() * pool.length)];
        const chosen =
          chosenBucket[Math.floor(rand() * chosenBucket.length)];

        return {
          x: chosen.px / w,
          y: chosen.py / h,
          px: chosen.px,
          py: chosen.py,
          rgb: { r: chosen.r, g: chosen.g, b: chosen.b },
          hue: classifyHue(chosen.r, chosen.g, chosen.b),
        };
      }
    }

    return null;
  }

  function shuffleFisherYates(items, rng = Math.random) {
    const rand = typeof rng === "function" ? rng : Math.random;
    const arr = Array.isArray(items) ? items.slice() : [];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function getUniqueCountryPool(flags = FLAGS) {
    const byCode = new Map();
    for (const flag of Array.isArray(flags) ? flags : []) {
      if (!flag || !flag.code || flag.difficulty === "exclude") continue;
      const cc = String(flag.code).toLowerCase();
      if (!byCode.has(cc) && Array.isArray(flag.pinColors) && flag.pinColors.length > 0) {
        byCode.set(cc, { ...flag, code: cc });
      }
    }
    return Array.from(byCode.values());
  }

  function pickFlagByDifficulty(pool, diff, recentCodes, rng) {
    const diffPool = pool.filter((f) => f.difficulty === diff);
    const validCodes = new Set(diffPool.map((f) => f.code));
    const cleanRecent = [];
    const recentSet = new Set();
    for (const raw of Array.isArray(recentCodes) ? recentCodes : []) {
      const cc = String(raw || "").toLowerCase();
      if (validCodes.has(cc) && !recentSet.has(cc)) {
        recentSet.add(cc);
        cleanRecent.push(cc);
      }
    }
    const fresh = shuffleFisherYates(
      diffPool.filter((f) => !recentSet.has(f.code)),
      rng
    );
    if (fresh.length > 0) return fresh[0];
    const byCode = new Map(diffPool.map((f) => [f.code, f]));
    const oldest = cleanRecent.slice().reverse().map((c) => byCode.get(c)).filter(Boolean);
    return oldest[0] || diffPool[0] || null;
  }

  function buildFlagRoundPalette(targetFlag, targetPinColor, pool, usedCodes, rng, minOklab = 0.055, enforceHue = true) {
    for (let attempt = 0; attempt < 30; attempt++) {
      const picked = [
        {
          code: targetFlag.code,
          hex: targetPinColor.hex,
          rgb: { ...targetPinColor.rgb },
          lab: rgbToLab(targetPinColor.rgb.r, targetPinColor.rgb.g, targetPinColor.rgb.b),
          hue: targetPinColor.hue,
          isTarget: true,
        },
      ];
      const candidates = shuffleFisherYates(
        pool.filter((f) => f.code !== targetFlag.code && !usedCodes.has(f.code)),
        rng
      );
      for (const candFlag of candidates) {
        if (picked.length >= 16) break;
        const pCols = shuffleFisherYates(candFlag.pinColors, rng);
        for (const col of pCols) {
          if (picked.every((p) => oklabDeltaE(p.rgb, col.rgb) >= minOklab)) {
            picked.push({
              code: candFlag.code,
              hex: col.hex,
              rgb: { ...col.rgb },
              lab: rgbToLab(col.rgb.r, col.rgb.g, col.rgb.b),
              hue: col.hue,
              isTarget: false,
            });
            break;
          }
        }
      }
      if (picked.length < 16) continue;
      if (enforceHue && isHueConcentrated(picked.map((p) => p.lab))) continue;
      return shuffleFisherYates(picked, rng);
    }
    return null;
  }

  function createFlagGameSession(options = {}) {
    const rng = typeof options.rng === "function" ? options.rng : Math.random;
    const pool = getUniqueCountryPool(options.pool || FLAGS);
    const recentByDiff = options.recentByDiff || {};

    for (let gameTry = 0; gameTry < 40; gameTry++) {
      const targetFlags = DIFFICULTY_ORDER.map((diff) =>
        pickFlagByDifficulty(pool, diff, recentByDiff[diff], rng)
      );
      if (targetFlags.some((f) => !f)) break;

      const targetPinColors = targetFlags.map((flag) => {
        const cols = flag.pinColors;
        return cols[Math.floor(rng() * cols.length)];
      });
      const usedCodes = new Set(targetFlags.map((f) => f.code));
      const rounds = [];
      let failed = false;

      for (let i = 0; i < targetFlags.length; i++) {
        const pal = buildFlagRoundPalette(
          targetFlags[i],
          targetPinColors[i],
          pool,
          usedCodes,
          rng,
          0.055,
          true
        );
        if (!pal) {
          failed = true;
          break;
        }
        for (const item of pal) usedCodes.add(item.code);
        rounds.push({
          flag: targetFlags[i],
          pinColor: targetPinColors[i],
          paletteItems: pal,
        });
      }
      if (!failed) {
        return { rounds };
      }
    }

    // Fallback: relax OKLab threshold slightly while keeping targets excluded
    const targetFlags = DIFFICULTY_ORDER.map((diff) =>
      pickFlagByDifficulty(pool, diff, recentByDiff[diff], rng)
    );
    const targetPinColors = targetFlags.map((f) => f.pinColors[0]);
    const targetCodes = new Set(targetFlags.map((f) => f.code));
    const usedCodes = new Set(targetCodes);
    const rounds = targetFlags.map((flag, i) => {
      let pal = buildFlagRoundPalette(flag, targetPinColors[i], pool, usedCodes, rng, 0.04, true);
      if (!pal) {
        pal = buildFlagRoundPalette(flag, targetPinColors[i], pool, targetCodes, rng, 0.04, false);
      }
      for (const item of pal || []) usedCodes.add(item.code);
      return {
        flag,
        pinColor: targetPinColors[i],
        paletteItems: pal || [],
      };
    });
    return { rounds };
  }

  const exportsObj = {
    FLAGS,
    DIFFICULTY_ORDER,
    getFlagSvgUrls,
    loadFlagSvgData,
    loadFlagSvgImage,
    svgTextToImage,
    countryCodeToEmoji,
    recolorFlagSvg,
    rgbToLab,
    ciede2000,
    rgbToOklab,
    oklabDeltaE,
    isHueConcentrated,
    isValidTargetColor,
    isValidPinColor,
    classifyHue,
    findValidPin,
    shuffleFisherYates,
    getUniqueCountryPool,
    createFlagGameSession,
  };

  window.IroGuesserFlags = Object.assign(window.IroGuesserFlags || {}, exportsObj);
  window.FlagColorGame = Object.assign(window.FlagColorGame || {}, exportsObj);
})();
