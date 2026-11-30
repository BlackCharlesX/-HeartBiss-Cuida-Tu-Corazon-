import { DataTypes } from 'sequelize'
import { sequelize } from '../config/database.js'

export const DEFAULT_ADS_CONFIG = {
  isEnabled: true,
  previewMode: true,
  adsenseClientId: 'ca-pub-5493176616479569',
  adsenseSlotId: '',
  admobAppId: '',
  admobBannerId: '',
  admobTestMode: true,
  placements: {
    home: true,
    news: true,
    diseases: true,
    programs: true,
    nutraceuticals: true,
    articles: true,
  },
  previewHeadline: 'Campaña de Salud Preventiva y Bienestar Cardiovascular',
  previewDescription:
    'Espacio publicitario oficial optimizado para Google AdSense (Web) y Google AdMob (Android). Configura tu Publisher ID desde el Panel de Administración.',
  previewCtaText: 'Más información',
  previewCtaUrl: '/enfermedades',
}

const AdsConfig = sequelize.define(
  'AdsConfig',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    isEnabled: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    previewMode: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    adsenseClientId: {
      type: DataTypes.STRING(120),
      allowNull: false,
      defaultValue: DEFAULT_ADS_CONFIG.adsenseClientId,
    },
    adsenseSlotId: {
      type: DataTypes.STRING(120),
      allowNull: false,
      defaultValue: '',
    },
    admobAppId: {
      type: DataTypes.STRING(120),
      allowNull: false,
      defaultValue: '',
    },
    admobBannerId: {
      type: DataTypes.STRING(120),
      allowNull: false,
      defaultValue: '',
    },
    admobTestMode: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    placements: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: {
        home: true,
        news: true,
        diseases: true,
        programs: true,
        nutraceuticals: true,
        articles: true,
      },
    },
    previewHeadline: {
      type: DataTypes.STRING(180),
      allowNull: false,
      defaultValue: DEFAULT_ADS_CONFIG.previewHeadline,
    },
    previewDescription: {
      type: DataTypes.STRING(320),
      allowNull: false,
      defaultValue: DEFAULT_ADS_CONFIG.previewDescription,
    },
    previewCtaText: {
      type: DataTypes.STRING(80),
      allowNull: false,
      defaultValue: DEFAULT_ADS_CONFIG.previewCtaText,
    },
    previewCtaUrl: {
      type: DataTypes.STRING(300),
      allowNull: false,
      defaultValue: DEFAULT_ADS_CONFIG.previewCtaUrl,
    },
  },
  {
    tableName: 'ads_configs',
    timestamps: true,
    underscored: true,
  }
)

export async function ensureDefaultAdsConfig() {
  try {
    let config = await AdsConfig.findOne({ order: [['id', 'ASC']] })
    if (!config) {
      config = await AdsConfig.create({ ...DEFAULT_ADS_CONFIG })
    } else if (!config.adsenseClientId) {
      config.adsenseClientId = DEFAULT_ADS_CONFIG.adsenseClientId
      await config.save()
    }
    return config
  } catch (err) {
    console.warn('⚠️  Error sincronizando AdsConfig:', err.message)
    return null
  }
}

export default AdsConfig
