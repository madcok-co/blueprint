import { HTTPTriggerNode } from './HTTPTriggerNode';
import { MessageTriggerNode, CronTriggerNode, GRPCTriggerNode } from './TriggerNodes';
import { DatabaseQueryNode, DatabaseExecuteNode } from './DatabaseNode';
import { TransformNode, ConditionNode, LoopNode } from './TransformNode';
import { HTTPResponseNode } from './ResponseNode';
import { ServiceCallNode } from './ServiceCallNode';
import { VariableDeclareNode, VariableAssignNode, ConstantDeclareNode } from './VariableNodes';
import { IfConditionNode, IfElseNode, SwitchCaseNode, ForLoopNode, ForRangeNode } from './ControlFlowNodes';
import { ErrorCreateNode, ErrorCheckNode, ErrorWrapNode } from './ErrorHandlingNodes';
import { StringFormatNode, StringSplitNode, StringJoinNode } from './StringNodes';
import { JSONMarshalNode, JSONUnmarshalNode } from './JSONNodes';
import { LogInfoNode, LogErrorNode, LogWarnNode, LogDebugNode } from './LoggingNodes';
import { HTTPGetNode, HTTPPostNode, HTTPPutNode, HTTPDeleteNode } from './HTTPNodes';
import { DatabaseTransactionBeginNode, DatabaseTransactionCommitNode, DatabaseTransactionRollbackNode, DatabaseWithTxNode } from './TransactionNodes';
import { CircuitBreakerNode, RetryNode, RateLimiterNode } from './ResilienceNodes';
import { MiddlewareLoggerNode, MiddlewareCompressionNode, MiddlewareCorsNode, MiddlewareCsrfNode } from './MiddlewareNodes';
import { MessagePublishNode, MessageSubscribeNode } from './MessageBrokerNodes';
import { ValidateNode, ValidateStructNode, ValidateEmailNode, ValidateURLNode, ValidatePhoneNode, ValidateCustomNode, SanitizeNode, SanitizeHTMLNode, SanitizeSQLNode } from './ValidationNodes';
import { NodeType } from '../../types/node';

export const nodeTypes = {
  // Triggers
  [NodeType.HTTP_TRIGGER]: HTTPTriggerNode,
  [NodeType.MESSAGE_TRIGGER]: MessageTriggerNode,
  [NodeType.CRON_TRIGGER]: CronTriggerNode,
  [NodeType.GRPC_TRIGGER]: GRPCTriggerNode,
  
  // Variables
  [NodeType.VARIABLE_DECLARE]: VariableDeclareNode,
  [NodeType.VARIABLE_ASSIGN]: VariableAssignNode,
  [NodeType.CONSTANT_DECLARE]: ConstantDeclareNode,
  
  // Control Flow
  [NodeType.IF_CONDITION]: IfConditionNode,
  [NodeType.IF_ELSE]: IfElseNode,
  [NodeType.SWITCH_CASE]: SwitchCaseNode,
  [NodeType.FOR_LOOP]: ForLoopNode,
  [NodeType.FOR_RANGE]: ForRangeNode,
  
  // Database
  [NodeType.DATABASE_QUERY]: DatabaseQueryNode,
  [NodeType.DATABASE_EXECUTE]: DatabaseExecuteNode,
  [NodeType.DATABASE_TRANSACTION_BEGIN]: DatabaseTransactionBeginNode,
  [NodeType.DATABASE_TRANSACTION_COMMIT]: DatabaseTransactionCommitNode,
  [NodeType.DATABASE_TRANSACTION_ROLLBACK]: DatabaseTransactionRollbackNode,
  [NodeType.DATABASE_WITH_TX]: DatabaseWithTxNode,
  
  // Error Handling
  [NodeType.ERROR_CREATE]: ErrorCreateNode,
  [NodeType.ERROR_CHECK]: ErrorCheckNode,
  [NodeType.ERROR_WRAP]: ErrorWrapNode,
  
  // String Operations
  [NodeType.STRING_FORMAT]: StringFormatNode,
  [NodeType.STRING_SPLIT]: StringSplitNode,
  [NodeType.STRING_JOIN]: StringJoinNode,
  
  // JSON
  [NodeType.JSON_MARSHAL]: JSONMarshalNode,
  [NodeType.JSON_UNMARSHAL]: JSONUnmarshalNode,
  
  // HTTP Client
  [NodeType.HTTP_GET]: HTTPGetNode,
  [NodeType.HTTP_POST]: HTTPPostNode,
  [NodeType.HTTP_PUT]: HTTPPutNode,
  [NodeType.HTTP_DELETE]: HTTPDeleteNode,
  
  // Logging
  [NodeType.LOG_INFO]: LogInfoNode,
  [NodeType.LOG_ERROR]: LogErrorNode,
  [NodeType.LOG_WARN]: LogWarnNode,
  [NodeType.LOG_DEBUG]: LogDebugNode,
  
  // Message Broker
  [NodeType.MESSAGE_PUBLISH]: MessagePublishNode,
  [NodeType.MESSAGE_SUBSCRIBE]: MessageSubscribeNode,
  
  // Validation
  [NodeType.VALIDATE]: ValidateNode,
  [NodeType.VALIDATE_STRUCT]: ValidateStructNode,
  [NodeType.VALIDATE_EMAIL]: ValidateEmailNode,
  [NodeType.VALIDATE_URL]: ValidateURLNode,
  [NodeType.VALIDATE_PHONE]: ValidatePhoneNode,
  [NodeType.VALIDATE_CUSTOM]: ValidateCustomNode,
  [NodeType.SANITIZE]: SanitizeNode,
  [NodeType.SANITIZE_HTML]: SanitizeHTMLNode,
  [NodeType.SANITIZE_SQL]: SanitizeSQLNode,
  
  // Resilience
  [NodeType.CIRCUIT_BREAKER]: CircuitBreakerNode,
  [NodeType.RETRY]: RetryNode,
  [NodeType.RATE_LIMITER]: RateLimiterNode,
  
  // Middleware
  [NodeType.MIDDLEWARE_LOGGER]: MiddlewareLoggerNode,
  [NodeType.MIDDLEWARE_COMPRESSION]: MiddlewareCompressionNode,
  [NodeType.MIDDLEWARE_CORS]: MiddlewareCorsNode,
  [NodeType.MIDDLEWARE_CSRF]: MiddlewareCsrfNode,
  
  // Inter-Service
  [NodeType.SERVICE_CALL]: ServiceCallNode,
  
  // Response
  [NodeType.HTTP_RESPONSE]: HTTPResponseNode,
};

export {
  HTTPTriggerNode,
  MessageTriggerNode,
  CronTriggerNode,
  GRPCTriggerNode,
  DatabaseQueryNode,
  DatabaseExecuteNode,
  TransformNode,
  ConditionNode,
  LoopNode,
  ServiceCallNode,
  HTTPResponseNode,
  VariableDeclareNode,
  VariableAssignNode,
  ConstantDeclareNode,
  IfConditionNode,
  IfElseNode,
  SwitchCaseNode,
  ForLoopNode,
  ForRangeNode,
  ErrorCreateNode,
  ErrorCheckNode,
  ErrorWrapNode,
  StringFormatNode,
  StringSplitNode,
  StringJoinNode,
  JSONMarshalNode,
  JSONUnmarshalNode,
  LogInfoNode,
  LogErrorNode,
  LogWarnNode,
  LogDebugNode,
  HTTPGetNode,
  HTTPPostNode,
  HTTPPutNode,
  HTTPDeleteNode,
  DatabaseTransactionBeginNode,
  DatabaseTransactionCommitNode,
  DatabaseTransactionRollbackNode,
  DatabaseWithTxNode,
  CircuitBreakerNode,
  RetryNode,
  RateLimiterNode,
  MiddlewareLoggerNode,
  MiddlewareCompressionNode,
  MiddlewareCorsNode,
  MiddlewareCsrfNode,
  MessagePublishNode,
  MessageSubscribeNode,
  ValidateNode,
  ValidateStructNode,
  ValidateEmailNode,
  ValidateURLNode,
  ValidatePhoneNode,
  ValidateCustomNode,
  SanitizeNode,
  SanitizeHTMLNode,
  SanitizeSQLNode,
};
