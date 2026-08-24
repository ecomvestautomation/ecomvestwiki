/**
 * The widget map. `Record<WidgetId, …>` means the compiler fails the build if a
 * WidgetId is added to the union without a component, or vice versa.
 *
 * `search` is the plain-text projection of each widget's own content, so a
 * document's interactive parts are findable rather than invisible to search.
 */
import type { ComponentType } from 'react';
import type { WidgetId } from '../wiki/types';

import { PaypalSetup, paypalSetupSearchText } from './PaypalSetup';
import { StripeSteps, stripeStepsSearchText } from './StripeSteps';
import {
  GmcFoundation,
  PaymentMatcher,
  gmcFoundationSearchText,
  paymentMatcherSearchText,
} from './GmcFoundation';
import { GateTimers, GmcStages, GmcTimeline, gmcStagesSearchText } from './GmcStages';
import {
  CatalogAuditPrompt,
  RiskRegister,
  catalogAuditPromptSearchText,
  riskRegisterSearchText,
} from './RiskRegister';
import {
  GmcAppealPaths,
  GmcDiagnosis,
  GmcEvidence,
  gmcAppealPathsSearchText,
  gmcDiagnosisSearchText,
  gmcEvidenceSearchText,
} from './GmcSuspension';
import {
  TplAppeal,
  TplGenerators,
  TplMessage,
  TplPages,
  tplAppealSearchText,
  tplGeneratorsSearchText,
  tplMessageSearchText,
  tplPagesSearchText,
} from './GmcTemplates';
import { ListingFlow, listingFlowSearchText } from './ListingFlow';
import {
  EvaluationCriteria,
  KeepRemove,
  SpendThreshold,
  evaluationCriteriaSearchText,
  keepRemoveSearchText,
  spendThresholdSearchText,
} from './ProductEvaluation';
import {
  AtcDecision,
  BacklogDaily,
  BacklogWeekly,
  PriceNewFlow,
  PriceVsCompetitor,
  atcDecisionSearchText,
  backlogDailySearchText,
  backlogWeeklySearchText,
  priceNewFlowSearchText,
  priceVsCompetitorSearchText,
} from './PriceSops';
import { MetaTestingTimeline, metaTestingSearchText } from './MetaTesting';
import {
  RefundHqPipeline,
  RefundHqResponse,
  refundHqPipelineSearchText,
  refundHqResponseSearchText,
} from './RefundHq';
import { OrderTriageSteps, orderTriageSearchText } from './OrderTriage';
import { OrderDeadline, orderDeadlineSearchText } from './OrderDeadline';
import { BeforeAfter, beforeAfterSearchText } from './BeforeAfter';
import { RefundAlertFlows, refundAlertsSearchText } from './RefundAlerts';
import {
  DisputeDefinitions,
  DisputeKillLines,
  DisputePrevention,
  DisputeProcessor,
  DisputeResponse,
  disputeDefinitionsSearchText,
  disputeKillLinesSearchText,
  disputePreventionSearchText,
  disputeProcessorSearchText,
  disputeResponseSearchText,
} from './DisputeEngine';
import {
  DisputeHealthActions,
  DisputeHealthRates,
  disputeHealthActionsSearchText,
  disputeHealthRatesSearchText,
} from './DisputeHealth';
import {
  FactsheetLifecycle,
  FactsheetPrompt,
  FactsheetSheet,
  factsheetLifecycleSearchText,
  factsheetPromptSearchText,
  factsheetSheetSearchText,
} from './StoreFactsheet';
import {
  HandoverKnowledgeDoc,
  HandoverMeetings,
  HandoverRoles,
  HandoverRules,
  HandoverSetup,
  HandoverTopics,
  handoverKnowledgeDocSearchText,
  handoverMeetingsSearchText,
  handoverRolesSearchText,
  handoverRulesSearchText,
  handoverSetupSearchText,
  handoverTopicsSearchText,
} from './PostHandover';
import {
  HandoverBuyerReady,
  HandoverFinancialChecklist,
  HandoverFinancialSteps,
  HandoverPayoutCutover,
  handoverBuyerReadySearchText,
  handoverFinancialChecklistSearchText,
  handoverFinancialStepsSearchText,
  handoverPayoutCutoverSearchText,
} from './FinancialHandover';
import {
  PaymentCoveragePlanner,
  PaymentGatewayMap,
  PaymentMethodsGlobe,
  paymentCoveragePlannerSearchText,
  paymentGatewayMapSearchText,
  paymentMethodsGlobeSearchText,
} from './PaymentTools';
import { ReferenceFacts, referenceFactsSearchText } from './ReferenceFacts';
import { SopRequests, sopRequestsSearchText } from './SopRequests';

interface WidgetEntry {
  Component: ComponentType;
  search: string;
}

export const WIDGETS: Record<WidgetId, WidgetEntry> = {
  'paypal-setup': { Component: PaypalSetup, search: paypalSetupSearchText },
  'stripe-steps': { Component: StripeSteps, search: stripeStepsSearchText },

  'gmc-foundation': { Component: GmcFoundation, search: gmcFoundationSearchText },
  'payment-matcher': { Component: PaymentMatcher, search: paymentMatcherSearchText },
  'gmc-timeline': { Component: GmcTimeline, search: 'GMC launch timeline stage overview runway' },
  'gate-timers': { Component: GateTimers, search: 'waiting gates gate 1 gate 2 date timer 5 10 days' },
  'gmc-stages': { Component: GmcStages, search: gmcStagesSearchText },
  'risk-register': { Component: RiskRegister, search: riskRegisterSearchText },
  'catalog-audit-prompt': { Component: CatalogAuditPrompt, search: catalogAuditPromptSearchText },
  'gmc-diagnosis': { Component: GmcDiagnosis, search: gmcDiagnosisSearchText },
  'gmc-appeal-paths': { Component: GmcAppealPaths, search: gmcAppealPathsSearchText },
  'gmc-evidence': { Component: GmcEvidence, search: gmcEvidenceSearchText },
  'tpl-appeal': { Component: TplAppeal, search: tplAppealSearchText },
  'tpl-message': { Component: TplMessage, search: tplMessageSearchText },
  'tpl-generators': { Component: TplGenerators, search: tplGeneratorsSearchText },
  'tpl-pages': { Component: TplPages, search: tplPagesSearchText },

  'listing-flow': { Component: ListingFlow, search: listingFlowSearchText },
  'spend-threshold': { Component: SpendThreshold, search: spendThresholdSearchText },
  'evaluation-criteria': { Component: EvaluationCriteria, search: evaluationCriteriaSearchText },
  'keep-remove': { Component: KeepRemove, search: keepRemoveSearchText },
  'price-new-flow': { Component: PriceNewFlow, search: priceNewFlowSearchText },
  'price-vs-competitor': { Component: PriceVsCompetitor, search: priceVsCompetitorSearchText },
  'backlog-daily': { Component: BacklogDaily, search: backlogDailySearchText },
  'backlog-weekly': { Component: BacklogWeekly, search: backlogWeeklySearchText },
  'atc-decision': { Component: AtcDecision, search: atcDecisionSearchText },
  'meta-testing-timeline': { Component: MetaTestingTimeline, search: metaTestingSearchText },

  'order-deadline': { Component: OrderDeadline, search: orderDeadlineSearchText },
  'order-triage-steps': { Component: OrderTriageSteps, search: orderTriageSearchText },
  'before-after': { Component: BeforeAfter, search: beforeAfterSearchText },
  'refund-hq-pipeline': { Component: RefundHqPipeline, search: refundHqPipelineSearchText },
  'refund-hq-response': { Component: RefundHqResponse, search: refundHqResponseSearchText },

  'refund-alert-flows': { Component: RefundAlertFlows, search: refundAlertsSearchText },
  'dispute-definitions': { Component: DisputeDefinitions, search: disputeDefinitionsSearchText },
  'dispute-kill-lines': { Component: DisputeKillLines, search: disputeKillLinesSearchText },
  'dispute-response': { Component: DisputeResponse, search: disputeResponseSearchText },
  'dispute-processor': { Component: DisputeProcessor, search: disputeProcessorSearchText },
  'dispute-prevention': { Component: DisputePrevention, search: disputePreventionSearchText },
  'dispute-health-rates': { Component: DisputeHealthRates, search: disputeHealthRatesSearchText },
  'dispute-health-actions': { Component: DisputeHealthActions, search: disputeHealthActionsSearchText },

  'factsheet-prompt': { Component: FactsheetPrompt, search: factsheetPromptSearchText },
  'factsheet-lifecycle': { Component: FactsheetLifecycle, search: factsheetLifecycleSearchText },
  'factsheet-sheet': { Component: FactsheetSheet, search: factsheetSheetSearchText },
  'handover-setup': { Component: HandoverSetup, search: handoverSetupSearchText },
  'handover-roles': { Component: HandoverRoles, search: handoverRolesSearchText },
  'handover-meetings': { Component: HandoverMeetings, search: handoverMeetingsSearchText },
  'handover-rules': { Component: HandoverRules, search: handoverRulesSearchText },
  'handover-topics': { Component: HandoverTopics, search: handoverTopicsSearchText },
  'handover-knowledge-doc': { Component: HandoverKnowledgeDoc, search: handoverKnowledgeDocSearchText },
  'handover-buyer-ready': { Component: HandoverBuyerReady, search: handoverBuyerReadySearchText },
  'handover-payout-cutover': { Component: HandoverPayoutCutover, search: handoverPayoutCutoverSearchText },
  'handover-financial-steps': { Component: HandoverFinancialSteps, search: handoverFinancialStepsSearchText },
  'handover-financial-checklist': { Component: HandoverFinancialChecklist, search: handoverFinancialChecklistSearchText },

  'payment-gateway-map': { Component: PaymentGatewayMap, search: paymentGatewayMapSearchText },
  'payment-methods-globe': { Component: PaymentMethodsGlobe, search: paymentMethodsGlobeSearchText },
  'payment-coverage-planner': { Component: PaymentCoveragePlanner, search: paymentCoveragePlannerSearchText },

  'reference-facts': { Component: ReferenceFacts, search: referenceFactsSearchText },
  'sop-requests': { Component: SopRequests, search: sopRequestsSearchText },
};
