/**
 * FrankX Product Delivery System
 * Handles digital product delivery via email and access codes
 */

import { buildPaidDownloadUrl, resolvePaidBlobKey } from './paid-download'
import { getProductById } from './products'

// Product delivery configuration
export interface DeliveryConfig {
  productId: string
  deliveryType: 'pdf' | 'access-code' | 'email-course' | 'external'
  files?: string[]
  accessCategories?: string[]
  emailTemplateId?: string
}

// Delivery configurations for each product
export const DELIVERY_CONFIG: Record<string, DeliveryConfig> = {
  'creative-ai-toolkit': {
    productId: 'creative-ai-toolkit',
    deliveryType: 'pdf',
    files: ['creative-ai-toolkit-v1.pdf'],
    emailTemplateId: 'product-delivery',
  },
  'vibe-os': {
    productId: 'vibe-os',
    deliveryType: 'pdf',
    files: ['Vibe-OS-Guide.pdf'],
    accessCategories: ['music-creation', 'state-management', 'creative'],
    emailTemplateId: 'free-product',
  },
  'creation-chronicles': {
    productId: 'creation-chronicles',
    deliveryType: 'pdf',
    files: ['creation-chronicles-framework.pdf'],
    emailTemplateId: 'product-delivery',
  },
  'generative-creator-os': {
    productId: 'generative-creator-os',
    deliveryType: 'access-code',
    files: ['GenCreator-OS-Guide.pdf'],
    accessCategories: ['image-generation', 'creative', 'writing', 'multi-modal'],
    emailTemplateId: 'premium-product',
  },
  'agentic-creator-os': {
    productId: 'agentic-creator-os',
    deliveryType: 'access-code',
    files: [
      'ACOS-Release-Desk-v1.zip',
      'ACOS-Quickstart-Guide.pdf',
      'ACOS-Complete-Reference.pdf',
      'ACOS-Custom-Agent-Guide.pdf',
    ],
    accessCategories: ['agent-development', 'ai-architecture', 'coding'],
    emailTemplateId: 'premium-product',
  },
  'suno-prompt-library': {
    productId: 'suno-prompt-library',
    deliveryType: 'pdf',
    files: [
      'suno-prompt-library-guide.pdf',
      'suno-prompt-library-notion.zip',
      'suno-prompt-cheatsheet.pdf',
    ],
    emailTemplateId: 'product-delivery',
  },
  'system-architect-starter-kit': {
    productId: 'system-architect-starter-kit',
    deliveryType: 'access-code',
    // Basename of data/products.json delivery.files[0].blobKey; the blob does not exist yet.
    files: ['starter-kit-v1.zip'],
    accessCategories: ['systems-architecture', 'ai-architecture'],
    emailTemplateId: 'premium-product',
  },
  'command-center-template': {
    productId: 'command-center-template',
    deliveryType: 'access-code',
    files: ['The-Command-Center-Template.zip'],
    accessCategories: ['command-center', 'operations', 'executive-intelligence'],
    emailTemplateId: 'premium-product',
  },
  'visual-creation-loop': {
    productId: 'visual-creation-loop',
    deliveryType: 'access-code',
    files: ['Visual-Creation-Loop.zip'],
    accessCategories: ['creative', 'image-generation', 'video-generation'],
    emailTemplateId: 'premium-product',
  },
  'income-architecture-blueprint': {
    productId: 'income-architecture-blueprint',
    deliveryType: 'pdf',
    files: ['Income-Architecture-Blueprint.pdf'],
    emailTemplateId: 'product-delivery',
  },
  'dpi-field-kit': {
    productId: 'dpi-field-kit',
    deliveryType: 'access-code',
    files: ['DPI-Field-Kit.zip'],
    accessCategories: ['sovereign-wealth', 'dpi'],
    emailTemplateId: 'premium-product',
  },
  'agent-fleet-pro': {
    productId: 'agent-fleet-pro',
    deliveryType: 'access-code',
    files: ['Agent-Fleet-Pro.zip'],
    accessCategories: ['multi-agent', 'orchestration', 'coding'],
    emailTemplateId: 'premium-product',
  },
  'memory-palace-os': {
    productId: 'memory-palace-os',
    deliveryType: 'access-code',
    files: ['Memory-Palace-OS.zip'],
    accessCategories: ['memory-vaults', 'knowledge-architecture'],
    emailTemplateId: 'premium-product',
  },
  'agentic-media-machine': {
    productId: 'agentic-media-machine',
    deliveryType: 'access-code',
    files: ['Agentic-Media-Machine.zip'],
    accessCategories: ['creator-intelligence', 'content-engine'],
    emailTemplateId: 'premium-product',
  },
  'starlight-operator-pack': {
    productId: 'starlight-operator-pack',
    deliveryType: 'access-code',
    files: ['Starlight-Operator-Pack.zip'],
    accessCategories: ['starlight-protocol', 'council-harness'],
    emailTemplateId: 'premium-product',
  },
}

/**
 * Generate a secure access code for premium content
 */
export function generateAccessCode(productId: string): string {
  const prefix = productId.replace(/-/g, '').substring(0, 4).toUpperCase()
  const timestamp = Date.now().toString(36).toUpperCase()
  const random = Math.random().toString(36).substring(2, 8).toUpperCase()
  return `${prefix}-${timestamp}-${random}`
}

/**
 * Signed link to a paid file, served by /api/download/paid.
 * `issuedAt` is the purchase time so a retried delivery builds the same link.
 */
export function getProductDownloadUrl(productId: string, filename: string, issuedAt: number): string {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.frankx.ai'
  return buildPaidDownloadUrl(productId, filename, issuedAt, baseUrl)
}

/**
 * Get the delivery configuration for a product
 */
export function getDeliveryConfig(productId: string): DeliveryConfig | undefined {
  return DELIVERY_CONFIG[productId]
}

/**
 * Email template data for product delivery
 */
export interface ProductEmailData {
  customerName: string
  customerEmail: string
  productName: string
  productId: string
  downloadLinks: Array<{ name: string; url: string }>
  /** Configured files with no stored blob in data/products.json. Non-empty means the product cannot be delivered. */
  undeliverableFiles: string[]
  accessCode?: string
  bonusContent?: string[]
}

/**
 * Generate email data for a product purchase
 */
export function generateProductEmailData(
  productId: string,
  customerName: string,
  customerEmail: string,
  issuedAt: number = Date.now()
): ProductEmailData | null {
  const product = getProductById(productId)
  const config = getDeliveryConfig(productId)

  if (!product || !config) {
    return null
  }

  const files = config.files || []
  const downloadLinks = files.map((file) => ({
    name: file.replace('.pdf', '').replace(/-/g, ' '),
    url: getProductDownloadUrl(productId, file, issuedAt),
  }))

  return {
    customerName,
    customerEmail,
    productName: product.name,
    productId,
    downloadLinks,
    undeliverableFiles: files.filter((file) => !resolvePaidBlobKey(productId, file)),
    accessCode: config.deliveryType === 'access-code' ? generateAccessCode(productId) : undefined,
    bonusContent: config.accessCategories,
  }
}

/**
 * Gumroad webhook payload type
 */
export interface GumroadWebhookPayload {
  email: string
  full_name: string
  product_id: string
  product_name: string
  sale_id: string
  sale_timestamp: string
  price: number
  currency: string
  test?: boolean
}

/**
 * Lemon Squeezy webhook payload type (simplified)
 */
export interface LemonSqueezyWebhookPayload {
  meta: {
    event_name: 'order_created' | 'subscription_created' | 'license_key_created'
  }
  data: {
    id: string
    attributes: {
      user_email: string
      user_name: string
      product_id: number
      product_name: string
      total: number
      currency: string
      status: string
    }
  }
}
