//region block: polyfills
if (typeof Math.imul === 'undefined') {
  Math.imul = function imul(a, b) {
    return (a & 4.29490176E9) * (b & 65535) + (a & 65535) * (b | 0) | 0;
  };
}
if (typeof ArrayBuffer.isView === 'undefined') {
  ArrayBuffer.isView = function (a) {
    return a != null && a.__proto__ != null && a.__proto__.__proto__ === Int8Array.prototype.__proto__;
  };
}
//endregion
//region block: imports
var imul_0 = Math.imul;
var isView = ArrayBuffer.isView;
//endregion
//region block: pre-declaration
class CharSequence {}
class Number_0 {}
class Char {}
class Collection {}
class KtList {}
class Companion {
  constructor() {
    Companion_instance = this;
    this.MIN_VALUE_1 = new Long(0, -2147483648);
    this.MAX_VALUE_1 = new Long(-1, 2147483647);
    this.SIZE_BYTES_1 = 8;
    this.SIZE_BITS_1 = 64;
  }
}
class Long extends Number_0 {
  constructor(low, high) {
    Companion_getInstance();
    super();
    this.low_1 = low;
    this.high_1 = high;
  }
  toString() {
    return toStringImpl(this, 10);
  }
  valueOf() {
    return toNumber(this);
  }
}
class Unit {
  toString() {
    return 'kotlin.Unit';
  }
}
class AbstractCollection {
  static new_kotlin_collections_AbstractCollection_ddhn3c_k$() {
    return createThis(this);
  }
  isEmpty_y1axqb_k$() {
    return this.get_size_woubt6_k$() === 0;
  }
  toString() {
    return joinToString_0(this, ', ', '[', ']', VOID, VOID, AbstractCollection$toString$lambda(this));
  }
  toArray() {
    return collectionToArray(this);
  }
}
class AbstractMutableCollection extends AbstractCollection {
  static new_kotlin_collections_AbstractMutableCollection_jgoj1k_k$() {
    return this.new_kotlin_collections_AbstractCollection_ddhn3c_k$();
  }
  toJSON() {
    return this.toArray();
  }
  checkIsMutable_jn1ih0_k$() {
  }
}
class IteratorImpl {
  constructor($outer) {
    this.$this_1 = $outer;
    this.index_1 = 0;
    this.last_1 = -1;
  }
  hasNext_bitz1p_k$() {
    return this.index_1 < this.$this_1.get_size_woubt6_k$();
  }
  next_20eer_k$() {
    if (!this.hasNext_bitz1p_k$())
      throw NoSuchElementException.new_kotlin_NoSuchElementException_wy3d4q_k$();
    var tmp = this;
    var _unary__edvuaz = this.index_1;
    this.index_1 = _unary__edvuaz + 1 | 0;
    tmp.last_1 = _unary__edvuaz;
    return this.$this_1.get_c1px32_k$(this.last_1);
  }
}
class AbstractMutableList extends AbstractMutableCollection {
  static new_kotlin_collections_AbstractMutableList_ddn594_k$() {
    var $this = this.new_kotlin_collections_AbstractMutableCollection_jgoj1k_k$();
    $this.modCount_1 = 0;
    return $this;
  }
  add_utx5q5_k$(element) {
    this.checkIsMutable_jn1ih0_k$();
    this.add_dl6gt3_k$(this.get_size_woubt6_k$(), element);
    return true;
  }
  iterator_jk1svi_k$() {
    return new IteratorImpl(this);
  }
}
class Companion_0 {
  constructor() {
    Companion_instance_0 = this;
    var tmp = this;
    // Inline function 'kotlin.also' call
    var this_0 = ArrayList.new_kotlin_collections_ArrayList_tdd6ob_k$(0);
    this_0.isReadOnly_1 = true;
    tmp.Empty_1 = this_0;
  }
}
class ArrayList extends AbstractMutableList {
  constructor(array) {
    return new.target.new_kotlin_collections_ArrayList_qfbsh5_k$(array);
  }
  static new_kotlin_collections_ArrayList_qfbsh5_k$(array) {
    Companion_getInstance_0();
    var $this = this.new_kotlin_collections_AbstractMutableList_ddn594_k$();
    $this.array_1 = array;
    $this.isReadOnly_1 = false;
    return $this;
  }
  static new_kotlin_collections_ArrayList_ony0vx_k$() {
    Companion_getInstance_0();
    // Inline function 'kotlin.emptyArray' call
    var tmp$ret$0 = [];
    return this.new_kotlin_collections_ArrayList_qfbsh5_k$(tmp$ret$0);
  }
  static new_kotlin_collections_ArrayList_tdd6ob_k$(initialCapacity) {
    Companion_getInstance_0();
    // Inline function 'kotlin.emptyArray' call
    var tmp$ret$0 = [];
    var $this = this.new_kotlin_collections_ArrayList_qfbsh5_k$(tmp$ret$0);
    // Inline function 'kotlin.require' call
    if (!(initialCapacity >= 0)) {
      var message = 'Negative initial capacity: ' + initialCapacity;
      throw IllegalArgumentException.new_kotlin_IllegalArgumentException_sfqr8_k$(toString_1(message));
    }
    return $this;
  }
  static new_kotlin_collections_ArrayList_nk3udn_k$(elements) {
    Companion_getInstance_0();
    // Inline function 'kotlin.collections.toTypedArray' call
    var tmp$ret$0 = copyToArray(elements);
    return this.new_kotlin_collections_ArrayList_qfbsh5_k$(tmp$ret$0);
  }
  get_size_woubt6_k$() {
    return this.array_1.length;
  }
  get_c1px32_k$(index) {
    return this.array_1[rangeCheck(this, index)];
  }
  add_utx5q5_k$(element) {
    this.checkIsMutable_jn1ih0_k$();
    // Inline function 'kotlin.js.asDynamic' call
    this.array_1.push(element);
    this.modCount_1 = this.modCount_1 + 1 | 0;
    return true;
  }
  add_dl6gt3_k$(index, element) {
    this.checkIsMutable_jn1ih0_k$();
    // Inline function 'kotlin.js.asDynamic' call
    this.array_1.splice(insertionRangeCheck(this, index), 0, element);
    this.modCount_1 = this.modCount_1 + 1 | 0;
  }
  toString() {
    return arrayToString(this.array_1);
  }
  toArray_jjyjqa_k$() {
    return [].slice.call(this.array_1);
  }
  toArray() {
    return this.toArray_jjyjqa_k$();
  }
  checkIsMutable_jn1ih0_k$() {
    if (this.isReadOnly_1)
      throw UnsupportedOperationException.new_kotlin_UnsupportedOperationException_cv3bvm_k$();
  }
}
class Exception extends Error {
  static new_kotlin_Exception_f32mds_k$() {
    var $this = createExternalThis(this, Error, [null]);
    setPropertiesToThrowableInstance($this);
    init_kotlin_Exception($this);
    return $this;
  }
  static new_kotlin_Exception_hsqbop_k$(message) {
    var $this = createExternalThis(this, Error, [message]);
    setPropertiesToThrowableInstance($this, message);
    init_kotlin_Exception($this);
    return $this;
  }
}
class RuntimeException extends Exception {
  static new_kotlin_RuntimeException_29f9zq_k$() {
    var $this = this.new_kotlin_Exception_f32mds_k$();
    init_kotlin_RuntimeException($this);
    return $this;
  }
  static new_kotlin_RuntimeException_xu1s8h_k$(message) {
    var $this = this.new_kotlin_Exception_hsqbop_k$(message);
    init_kotlin_RuntimeException($this);
    return $this;
  }
}
class UnsupportedOperationException extends RuntimeException {
  static new_kotlin_UnsupportedOperationException_cv3bvm_k$() {
    var $this = this.new_kotlin_RuntimeException_29f9zq_k$();
    init_kotlin_UnsupportedOperationException($this);
    return $this;
  }
}
class IllegalStateException extends RuntimeException {
  static new_kotlin_IllegalStateException_1wtnp1_k$() {
    var $this = this.new_kotlin_RuntimeException_29f9zq_k$();
    init_kotlin_IllegalStateException($this);
    return $this;
  }
  static new_kotlin_IllegalStateException_w47ei6_k$(message) {
    var $this = this.new_kotlin_RuntimeException_xu1s8h_k$(message);
    init_kotlin_IllegalStateException($this);
    return $this;
  }
}
class IllegalArgumentException extends RuntimeException {
  static new_kotlin_IllegalArgumentException_pv5o3f_k$() {
    var $this = this.new_kotlin_RuntimeException_29f9zq_k$();
    init_kotlin_IllegalArgumentException($this);
    return $this;
  }
  static new_kotlin_IllegalArgumentException_sfqr8_k$(message) {
    var $this = this.new_kotlin_RuntimeException_xu1s8h_k$(message);
    init_kotlin_IllegalArgumentException($this);
    return $this;
  }
}
class NoSuchElementException extends RuntimeException {
  static new_kotlin_NoSuchElementException_wy3d4q_k$() {
    var $this = this.new_kotlin_RuntimeException_29f9zq_k$();
    init_kotlin_NoSuchElementException($this);
    return $this;
  }
  static new_kotlin_NoSuchElementException_eborbh_k$(message) {
    var $this = this.new_kotlin_RuntimeException_xu1s8h_k$(message);
    init_kotlin_NoSuchElementException($this);
    return $this;
  }
}
class IndexOutOfBoundsException extends RuntimeException {
  static new_kotlin_IndexOutOfBoundsException_cc7xqw_k$() {
    var $this = this.new_kotlin_RuntimeException_29f9zq_k$();
    init_kotlin_IndexOutOfBoundsException($this);
    return $this;
  }
  static new_kotlin_IndexOutOfBoundsException_ddr8db_k$(message) {
    var $this = this.new_kotlin_RuntimeException_xu1s8h_k$(message);
    init_kotlin_IndexOutOfBoundsException($this);
    return $this;
  }
}
class ArithmeticException extends RuntimeException {
  static new_kotlin_ArithmeticException_t7nj4q_k$() {
    var $this = this.new_kotlin_RuntimeException_29f9zq_k$();
    init_kotlin_ArithmeticException($this);
    return $this;
  }
  static new_kotlin_ArithmeticException_y2sjkx_k$(message) {
    var $this = this.new_kotlin_RuntimeException_xu1s8h_k$(message);
    init_kotlin_ArithmeticException($this);
    return $this;
  }
}
class KClassImpl {
  toString() {
    return 'class ' + this.get_simpleName_r6f8py_k$();
  }
}
class PrimitiveKClassImpl extends KClassImpl {
  constructor(jClass, givenSimpleName, isInstanceFunction) {
    super();
    this.jClass_1 = jClass;
    this.givenSimpleName_1 = givenSimpleName;
    this.isInstanceFunction_1 = isInstanceFunction;
  }
  get_simpleName_r6f8py_k$() {
    return this.givenSimpleName_1;
  }
}
class StringBuilder {
  constructor(content) {
    return new.target.new_kotlin_text_StringBuilder_7at1nh_k$(content);
  }
  static new_kotlin_text_StringBuilder_7at1nh_k$(content) {
    var $this = createThis(this);
    $this.string_1 = content;
    return $this;
  }
  static new_kotlin_text_StringBuilder_u46mrb_k$() {
    return this.new_kotlin_text_StringBuilder_7at1nh_k$('');
  }
  append_t84oo1_k$(value) {
    this.string_1 = this.string_1 + toString(value);
    return this;
  }
  append_jgojdo_k$(value) {
    this.string_1 = this.string_1 + toString_0(value);
    return this;
  }
  toString() {
    return this.string_1;
  }
}
class Companion_1 {
  constructor() {
    this.maxArraySize_1 = 2147483639;
  }
  checkElementIndex_s0yg86_k$(index, size) {
    if (index < 0 || index >= size) {
      throw IndexOutOfBoundsException.new_kotlin_IndexOutOfBoundsException_ddr8db_k$('index: ' + index + ', size: ' + size);
    }
  }
  checkPositionIndex_w4k0on_k$(index, size) {
    if (index < 0 || index > size) {
      throw IndexOutOfBoundsException.new_kotlin_IndexOutOfBoundsException_ddr8db_k$('index: ' + index + ', size: ' + size);
    }
  }
}
class EmptyList {
  constructor() {
    EmptyList_instance = this;
    this.serialVersionUID_1 = new Long(-1478467534, -1720727600);
  }
  toString() {
    return '[]';
  }
  get_size_woubt6_k$() {
    return 0;
  }
  isEmpty_y1axqb_k$() {
    return true;
  }
  get_c1px32_k$(index) {
    throw IndexOutOfBoundsException.new_kotlin_IndexOutOfBoundsException_ddr8db_k$("Empty list doesn't contain element at index " + index + '.');
  }
  iterator_jk1svi_k$() {
    return EmptyIterator_instance;
  }
}
class EmptyIterator {
  hasNext_bitz1p_k$() {
    return false;
  }
  next_20eer_k$() {
    throw NoSuchElementException.new_kotlin_NoSuchElementException_wy3d4q_k$();
  }
}
class IntIterator {
  next_20eer_k$() {
    return this.nextInt_ujorgc_k$();
  }
}
class Companion_2 {
  constructor() {
    Companion_instance_2 = this;
    this.EMPTY_1 = new IntRange(1, 0);
  }
}
class IntProgression {
  constructor(start, endInclusive, step) {
    if (step === 0)
      throw IllegalArgumentException.new_kotlin_IllegalArgumentException_sfqr8_k$('Step must be non-zero.');
    if (step === -2147483648)
      throw IllegalArgumentException.new_kotlin_IllegalArgumentException_sfqr8_k$('Step must be greater than Int.MIN_VALUE to avoid overflow on negation.');
    this.first_1 = start;
    this.last_1 = getProgressionLastElement(start, endInclusive, step);
    this.step_1 = step;
  }
  iterator_jk1svi_k$() {
    return new IntProgressionIterator(this.first_1, this.last_1, this.step_1);
  }
  toString() {
    return this.step_1 > 0 ? '' + this.first_1 + '..' + this.last_1 + ' step ' + this.step_1 : '' + this.first_1 + ' downTo ' + this.last_1 + ' step ' + (-this.step_1 | 0);
  }
}
class IntRange extends IntProgression {
  constructor(start, endInclusive) {
    Companion_getInstance_2();
    super(start, endInclusive, 1);
  }
  toString() {
    return '' + this.first_1 + '..' + this.last_1;
  }
}
class IntProgressionIterator extends IntIterator {
  constructor(first, last, step) {
    super();
    this.step_1 = step;
    this.finalElement_1 = last;
    this.hasNext_1 = this.step_1 > 0 ? first <= last : first >= last;
    this.next_1 = this.hasNext_1 ? first : this.finalElement_1;
  }
  hasNext_bitz1p_k$() {
    return this.hasNext_1;
  }
  nextInt_ujorgc_k$() {
    var value = this.next_1;
    if (value === this.finalElement_1) {
      if (!this.hasNext_1)
        throw NoSuchElementException.new_kotlin_NoSuchElementException_wy3d4q_k$();
      this.hasNext_1 = false;
    } else {
      this.next_1 = this.next_1 + this.step_1 | 0;
    }
    return value;
  }
}
class Companion_3 {}
class Ledger {
  constructor(games, ready, practice, status) {
    this.games_1 = games;
    this.ready_1 = ready;
    this.practice_1 = practice;
    this.status_1 = status;
    var containsArg = this.games_1;
    // Inline function 'kotlin.require' call
    // Inline function 'kotlin.require' call
    if (!(1 <= containsArg ? containsArg <= 5 : false)) {
      var message = 'Failed requirement.';
      throw IllegalArgumentException.new_kotlin_IllegalArgumentException_sfqr8_k$(toString_1(message));
    }
    // Inline function 'kotlin.require' call
    // Inline function 'kotlin.require' call
    if (!(this.ready_1.length <= 300 && this.ready_1.length === this.practice_1.length && this.practice_1.length === this.status_1.length)) {
      var message_0 = 'Failed requirement.';
      throw IllegalArgumentException.new_kotlin_IllegalArgumentException_sfqr8_k$(toString_1(message_0));
    }
    var tmp;
    var tmp0 = this.ready_1;
    var tmp$ret$6;
    $l$block: {
      // Inline function 'kotlin.collections.all' call
      var inductionVariable = 0;
      var last = tmp0.length;
      while (inductionVariable < last) {
        var element = tmp0[inductionVariable];
        inductionVariable = inductionVariable + 1 | 0;
        if (!(0 <= element ? element <= 31 : false)) {
          tmp$ret$6 = false;
          break $l$block;
        }
      }
      tmp$ret$6 = true;
    }
    if (tmp$ret$6) {
      var tmp0_0 = this.practice_1;
      var tmp$ret$8;
      $l$block_0: {
        // Inline function 'kotlin.collections.all' call
        var inductionVariable_0 = 0;
        var last_0 = tmp0_0.length;
        while (inductionVariable_0 < last_0) {
          var element_0 = tmp0_0[inductionVariable_0];
          inductionVariable_0 = inductionVariable_0 + 1 | 0;
          if (!(0 <= element_0 ? element_0 <= 31 : false)) {
            tmp$ret$8 = false;
            break $l$block_0;
          }
        }
        tmp$ret$8 = true;
      }
      tmp = tmp$ret$8;
    } else {
      tmp = false;
    }
    // Inline function 'kotlin.require' call
    // Inline function 'kotlin.require' call
    if (!tmp) {
      var message_1 = 'Failed requirement.';
      throw IllegalArgumentException.new_kotlin_IllegalArgumentException_sfqr8_k$(toString_1(message_1));
    }
    var tmp_0;
    var tmp0_1 = this.status_1;
    var tmp$ret$13;
    $l$block_1: {
      // Inline function 'kotlin.collections.all' call
      var inductionVariable_1 = 0;
      var last_1 = tmp0_1.length;
      while (inductionVariable_1 < last_1) {
        var element_1 = tmp0_1[inductionVariable_1];
        inductionVariable_1 = inductionVariable_1 + 1 | 0;
        if (!(0 <= element_1 ? element_1 <= 3 : false)) {
          tmp$ret$13 = false;
          break $l$block_1;
        }
      }
      tmp$ret$13 = true;
    }
    if (tmp$ret$13) {
      // Inline function 'kotlin.collections.count' call
      var count = 0;
      var indexedObject = this.status_1;
      var inductionVariable_2 = 0;
      var last_2 = indexedObject.length;
      while (inductionVariable_2 < last_2) {
        var element_2 = indexedObject[inductionVariable_2];
        inductionVariable_2 = inductionVariable_2 + 1 | 0;
        if (element_2 === 1) {
          count = count + 1 | 0;
        }
      }
      tmp_0 = count <= 5;
    } else {
      tmp_0 = false;
    }
    // Inline function 'kotlin.require' call
    // Inline function 'kotlin.require' call
    if (!tmp_0) {
      var message_2 = 'Failed requirement.';
      throw IllegalArgumentException.new_kotlin_IllegalArgumentException_sfqr8_k$(toString_1(message_2));
    }
    this.size_1 = this.ready_1.length;
    this.places_1 = imul_0(this.games_1, 5);
    var tmp_1 = this;
    // Inline function 'kotlin.collections.filter' call
    var tmp0_2 = get_indices(this.status_1);
    // Inline function 'kotlin.collections.filterTo' call
    var destination = ArrayList.new_kotlin_collections_ArrayList_ony0vx_k$();
    var inductionVariable_3 = tmp0_2.first_1;
    var last_3 = tmp0_2.last_1;
    if (inductionVariable_3 <= last_3)
      do {
        var element_3 = inductionVariable_3;
        inductionVariable_3 = inductionVariable_3 + 1 | 0;
        var it = element_3;
        if (this.status_1[it] === 1) {
          destination.add_utx5q5_k$(element_3);
        }
      }
       while (!(element_3 === last_3));
    tmp_1.locks_1 = destination;
  }
  neighbors_uwy8su_k$(i, includePractice) {
    var positions = includePractice ? this.ready_1[i] | this.practice_1[i] : this.ready_1[i];
    var future = this.games_1 > 1 ? positions << 5 : 0;
    switch (this.status_1[i]) {
      case 1:
        return positions;
      case 2:
        return future;
      case 3:
        return 0;
      default:
        return positions | future;
    }
  }
  fit_9g54cs_k$(includePractice) {
    var tmp = 0;
    var tmp_0 = this.size_1;
    var tmp_1 = new Int32Array(tmp_0);
    while (tmp < tmp_0) {
      var tmp_2 = tmp;
      tmp_1[tmp_2] = this.neighbors_uwy8su_k$(tmp_2, includePractice);
      tmp = tmp + 1 | 0;
    }
    var edges = tmp_1;
    var result = arrange(this, edges);
    var tmp0 = this.locks_1;
    var tmp$ret$1;
    $l$block: {
      // Inline function 'kotlin.collections.count' call
      var tmp_3;
      if (isInterface(tmp0, Collection)) {
        tmp_3 = tmp0.isEmpty_y1axqb_k$();
      } else {
        tmp_3 = false;
      }
      if (tmp_3) {
        tmp$ret$1 = 0;
        break $l$block;
      }
      var count = 0;
      var _iterator__ex2g4s = tmp0.iterator_jk1svi_k$();
      while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
        var element = _iterator__ex2g4s.next_20eer_k$();
        if (!contains(result, element)) {
          count = count + 1 | 0;
          checkCountOverflow(count);
        }
      }
      tmp$ret$1 = count;
    }
    var missing = tmp$ret$1;
    var tmp0_0 = get_indices(result);
    var tmp$ret$3;
    $l$block_0: {
      // Inline function 'kotlin.collections.count' call
      var tmp_4;
      if (isInterface(tmp0_0, Collection)) {
        tmp_4 = tmp0_0.isEmpty_y1axqb_k$();
      } else {
        tmp_4 = false;
      }
      if (tmp_4) {
        tmp$ret$3 = 0;
        break $l$block_0;
      }
      var count_0 = 0;
      var inductionVariable = tmp0_0.first_1;
      var last = tmp0_0.last_1;
      if (inductionVariable <= last)
        do {
          var element_0 = inductionVariable;
          inductionVariable = inductionVariable + 1 | 0;
          var s = element_0;
          if (result[s] >= 0 && (this.ready_1[result[s]] & 1 << (s % 5 | 0)) === 0) {
            count_0 = count_0 + 1 | 0;
            checkCountOverflow(count_0);
          }
        }
         while (!(element_0 === last));
      tmp$ret$3 = count_0;
    }
    var extra = tmp$ret$3;
    // Inline function 'kotlin.collections.count' call
    var count_1 = 0;
    var inductionVariable_0 = 0;
    var last_0 = result.length;
    while (inductionVariable_0 < last_0) {
      var element_1 = result[inductionVariable_0];
      inductionVariable_0 = inductionVariable_0 + 1 | 0;
      if (element_1 >= 0) {
        count_1 = count_1 + 1 | 0;
      }
    }
    var count_2 = count_1;
    var proof = missing > 0 ? lockConflict(this, edges) : bottleneck(this, edges);
    var tmp_5;
    if (missing > 0) {
      tmp_5 = (proof.demand_1 - proof.supply_1 | 0) === missing;
    } else {
      // Inline function 'kotlin.comparisons.maxOf' call
      var b = proof.demand_1 - proof.supply_1 | 0;
      tmp_5 = Math.max(0, b) === (this.places_1 - count_2 | 0);
    }
    // Inline function 'kotlin.check' call
    if (!tmp_5) {
      throw IllegalStateException.new_kotlin_IllegalStateException_w47ei6_k$('Check failed.');
    }
    return new Fit(result, count_2, extra, missing, proof);
  }
}
class Proof {
  constructor(kind, groups, demand, supply, loss, names, exposure) {
    kind = kind === VOID ? 0 : kind;
    groups = groups === VOID ? 0 : groups;
    demand = demand === VOID ? 0 : demand;
    supply = supply === VOID ? 0 : supply;
    loss = loss === VOID ? 0 : loss;
    var tmp;
    if (names === VOID) {
      // Inline function 'kotlin.intArrayOf' call
      tmp = new Int32Array([]);
    } else {
      tmp = names;
    }
    names = tmp;
    var tmp_0;
    if (exposure === VOID) {
      // Inline function 'kotlin.intArrayOf' call
      tmp_0 = new Int32Array([]);
    } else {
      tmp_0 = exposure;
    }
    exposure = tmp_0;
    this.kind_1 = kind;
    this.groups_1 = groups;
    this.demand_1 = demand;
    this.supply_1 = supply;
    this.loss_1 = loss;
    this.names_1 = names;
    this.exposure_1 = exposure;
  }
}
class Fit {
  constructor(slots, filled, drills, missingLocks, proof) {
    this.slots_1 = slots;
    this.filled_1 = filled;
    this.drills_1 = drills;
    this.missingLocks_1 = missingLocks;
    this.proof_1 = proof;
  }
  wire_2683p_k$() {
    // Inline function 'kotlin.intArrayOf' call
    var tmp0 = new Int32Array([this.filled_1, this.drills_1, this.missingLocks_1, this.proof_1.kind_1, this.proof_1.groups_1, this.proof_1.demand_1, this.proof_1.supply_1, this.proof_1.loss_1, this.proof_1.names_1.length]);
    // Inline function 'kotlin.collections.plus' call
    var elements = this.slots_1;
    var tmp0_0 = primitiveArrayConcat([tmp0, elements]);
    // Inline function 'kotlin.collections.plus' call
    var elements_0 = this.proof_1.names_1;
    var tmp0_1 = primitiveArrayConcat([tmp0_0, elements_0]);
    // Inline function 'kotlin.collections.plus' call
    var elements_1 = this.proof_1.exposure_1;
    return primitiveArrayConcat([tmp0_1, elements_1]);
  }
}
//endregion
function get_indices(_this__u8e3s4) {
  return new IntRange(0, get_lastIndex(_this__u8e3s4));
}
function contains(_this__u8e3s4, element) {
  return indexOf(_this__u8e3s4, element) >= 0;
}
function sum(_this__u8e3s4) {
  var sum = 0;
  var inductionVariable = 0;
  var last = _this__u8e3s4.length;
  while (inductionVariable < last) {
    var element = _this__u8e3s4[inductionVariable];
    inductionVariable = inductionVariable + 1 | 0;
    sum = sum + element | 0;
  }
  return sum;
}
function get_lastIndex(_this__u8e3s4) {
  return _this__u8e3s4.length - 1 | 0;
}
function indexOf(_this__u8e3s4, element) {
  var inductionVariable = 0;
  var last = _this__u8e3s4.length - 1 | 0;
  if (inductionVariable <= last)
    do {
      var index = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      if (element === _this__u8e3s4[index]) {
        return index;
      }
    }
     while (inductionVariable <= last);
  return -1;
}
function joinToString(_this__u8e3s4, separator, prefix, postfix, limit, truncated, transform) {
  separator = separator === VOID ? ', ' : separator;
  prefix = prefix === VOID ? '' : prefix;
  postfix = postfix === VOID ? '' : postfix;
  limit = limit === VOID ? -1 : limit;
  truncated = truncated === VOID ? '...' : truncated;
  transform = transform === VOID ? null : transform;
  return joinTo(_this__u8e3s4, StringBuilder.new_kotlin_text_StringBuilder_u46mrb_k$(), separator, prefix, postfix, limit, truncated, transform).toString();
}
function joinTo(_this__u8e3s4, buffer, separator, prefix, postfix, limit, truncated, transform) {
  separator = separator === VOID ? ', ' : separator;
  prefix = prefix === VOID ? '' : prefix;
  postfix = postfix === VOID ? '' : postfix;
  limit = limit === VOID ? -1 : limit;
  truncated = truncated === VOID ? '...' : truncated;
  transform = transform === VOID ? null : transform;
  buffer.append_jgojdo_k$(prefix);
  var count = 0;
  var inductionVariable = 0;
  var last = _this__u8e3s4.length;
  $l$loop: while (inductionVariable < last) {
    var element = _this__u8e3s4[inductionVariable];
    inductionVariable = inductionVariable + 1 | 0;
    count = count + 1 | 0;
    if (count > 1) {
      buffer.append_jgojdo_k$(separator);
    }
    if (limit < 0 || count <= limit) {
      appendElement(buffer, element, transform);
    } else
      break $l$loop;
  }
  if (limit >= 0 && count > limit) {
    buffer.append_jgojdo_k$(truncated);
  }
  buffer.append_jgojdo_k$(postfix);
  return buffer;
}
function joinToString_0(_this__u8e3s4, separator, prefix, postfix, limit, truncated, transform) {
  separator = separator === VOID ? ', ' : separator;
  prefix = prefix === VOID ? '' : prefix;
  postfix = postfix === VOID ? '' : postfix;
  limit = limit === VOID ? -1 : limit;
  truncated = truncated === VOID ? '...' : truncated;
  transform = transform === VOID ? null : transform;
  return joinTo_0(_this__u8e3s4, StringBuilder.new_kotlin_text_StringBuilder_u46mrb_k$(), separator, prefix, postfix, limit, truncated, transform).toString();
}
function joinTo_0(_this__u8e3s4, buffer, separator, prefix, postfix, limit, truncated, transform) {
  separator = separator === VOID ? ', ' : separator;
  prefix = prefix === VOID ? '' : prefix;
  postfix = postfix === VOID ? '' : postfix;
  limit = limit === VOID ? -1 : limit;
  truncated = truncated === VOID ? '...' : truncated;
  transform = transform === VOID ? null : transform;
  buffer.append_jgojdo_k$(prefix);
  var count = 0;
  var _iterator__ex2g4s = _this__u8e3s4.iterator_jk1svi_k$();
  $l$loop: while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
    var element = _iterator__ex2g4s.next_20eer_k$();
    count = count + 1 | 0;
    if (count > 1) {
      buffer.append_jgojdo_k$(separator);
    }
    if (limit < 0 || count <= limit) {
      appendElement(buffer, element, transform);
    } else
      break $l$loop;
  }
  if (limit >= 0 && count > limit) {
    buffer.append_jgojdo_k$(truncated);
  }
  buffer.append_jgojdo_k$(postfix);
  return buffer;
}
function toIntArray(_this__u8e3s4) {
  var result = new Int32Array(_this__u8e3s4.get_size_woubt6_k$());
  var index = 0;
  var _iterator__ex2g4s = _this__u8e3s4.iterator_jk1svi_k$();
  while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
    var element = _iterator__ex2g4s.next_20eer_k$();
    var _unary__edvuaz = index;
    index = _unary__edvuaz + 1 | 0;
    result[_unary__edvuaz] = element;
  }
  return result;
}
function take(_this__u8e3s4, n) {
  // Inline function 'kotlin.require' call
  if (!(n >= 0)) {
    var message = 'Requested element count ' + n + ' is less than zero.';
    throw IllegalArgumentException.new_kotlin_IllegalArgumentException_sfqr8_k$(toString_1(message));
  }
  if (n === 0)
    return emptyList();
  if (isInterface(_this__u8e3s4, Collection)) {
    if (n >= _this__u8e3s4.get_size_woubt6_k$())
      return toList(_this__u8e3s4);
    if (n === 1)
      return listOf(first(_this__u8e3s4));
  }
  var count = 0;
  var list = ArrayList.new_kotlin_collections_ArrayList_tdd6ob_k$(n);
  var _iterator__ex2g4s = _this__u8e3s4.iterator_jk1svi_k$();
  $l$loop: while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
    var item = _iterator__ex2g4s.next_20eer_k$();
    list.add_utx5q5_k$(item);
    count = count + 1 | 0;
    if (count === n)
      break $l$loop;
  }
  return optimizeReadOnlyList(list);
}
function toList(_this__u8e3s4) {
  if (isInterface(_this__u8e3s4, Collection)) {
    var tmp;
    switch (_this__u8e3s4.get_size_woubt6_k$()) {
      case 0:
        tmp = emptyList();
        break;
      case 1:
        var tmp_0;
        if (isInterface(_this__u8e3s4, KtList)) {
          tmp_0 = _this__u8e3s4.get_c1px32_k$(0);
        } else {
          tmp_0 = _this__u8e3s4.iterator_jk1svi_k$().next_20eer_k$();
        }

        tmp = listOf(tmp_0);
        break;
      default:
        tmp = toMutableList(_this__u8e3s4);
        break;
    }
    return tmp;
  }
  return optimizeReadOnlyList(toMutableList_0(_this__u8e3s4));
}
function first(_this__u8e3s4) {
  if (isInterface(_this__u8e3s4, KtList))
    return first_0(_this__u8e3s4);
  else {
    var iterator = _this__u8e3s4.iterator_jk1svi_k$();
    if (!iterator.hasNext_bitz1p_k$())
      throw NoSuchElementException.new_kotlin_NoSuchElementException_eborbh_k$('Collection is empty.');
    return iterator.next_20eer_k$();
  }
}
function toMutableList(_this__u8e3s4) {
  return ArrayList.new_kotlin_collections_ArrayList_nk3udn_k$(_this__u8e3s4);
}
function toMutableList_0(_this__u8e3s4) {
  if (isInterface(_this__u8e3s4, Collection))
    return toMutableList(_this__u8e3s4);
  return toCollection(_this__u8e3s4, ArrayList.new_kotlin_collections_ArrayList_ony0vx_k$());
}
function first_0(_this__u8e3s4) {
  if (_this__u8e3s4.isEmpty_y1axqb_k$())
    throw NoSuchElementException.new_kotlin_NoSuchElementException_eborbh_k$('List is empty.');
  return _this__u8e3s4.get_c1px32_k$(0);
}
function toCollection(_this__u8e3s4, destination) {
  var _iterator__ex2g4s = _this__u8e3s4.iterator_jk1svi_k$();
  while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
    var item = _iterator__ex2g4s.next_20eer_k$();
    destination.add_utx5q5_k$(item);
  }
  return destination;
}
function _get_value__a43j40($this) {
  return $this;
}
function toString($this) {
  // Inline function 'kotlin.js.unsafeCast' call
  return String.fromCharCode(_get_value__a43j40($this));
}
function toString_0(_this__u8e3s4) {
  var tmp1_elvis_lhs = _this__u8e3s4 == null ? null : toString_1(_this__u8e3s4);
  return tmp1_elvis_lhs == null ? 'null' : tmp1_elvis_lhs;
}
var Companion_instance;
function Companion_getInstance() {
  if (Companion_instance === VOID)
    new Companion();
  return Companion_instance;
}
function booleanArray(size) {
  var tmp0 = 'BooleanArray';
  // Inline function 'withType' call
  var array = fillArrayVal(Array(size), false);
  array.$type$ = tmp0;
  // Inline function 'kotlin.js.unsafeCast' call
  return array;
}
function fillArrayVal(array, initValue) {
  var inductionVariable = 0;
  var last = array.length - 1 | 0;
  if (inductionVariable <= last)
    do {
      var i = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      array[i] = initValue;
    }
     while (!(i === last));
  return array;
}
function get_ZERO() {
  _init_properties_boxedLong_kt__v24qrw();
  return ZERO;
}
var ZERO;
function get_ONE() {
  _init_properties_boxedLong_kt__v24qrw();
  return ONE;
}
var ONE;
function get_NEG_ONE() {
  _init_properties_boxedLong_kt__v24qrw();
  return NEG_ONE;
}
var NEG_ONE;
function get_MAX_VALUE() {
  _init_properties_boxedLong_kt__v24qrw();
  return MAX_VALUE;
}
var MAX_VALUE;
function get_MIN_VALUE() {
  _init_properties_boxedLong_kt__v24qrw();
  return MIN_VALUE;
}
var MIN_VALUE;
function get_TWO_PWR_24_() {
  _init_properties_boxedLong_kt__v24qrw();
  return TWO_PWR_24_;
}
var TWO_PWR_24_;
var longArrayClass;
function compare(_this__u8e3s4, other) {
  _init_properties_boxedLong_kt__v24qrw();
  if (equalsLong(_this__u8e3s4, other)) {
    return 0;
  }
  var thisNeg = isNegative(_this__u8e3s4);
  var otherNeg = isNegative(other);
  return thisNeg && !otherNeg ? -1 : !thisNeg && otherNeg ? 1 : isNegative(subtract(_this__u8e3s4, other)) ? -1 : 1;
}
function convertToInt(_this__u8e3s4) {
  _init_properties_boxedLong_kt__v24qrw();
  return _this__u8e3s4.low_1;
}
function toNumber(_this__u8e3s4) {
  _init_properties_boxedLong_kt__v24qrw();
  return _this__u8e3s4.high_1 * 4.294967296E9 + getLowBitsUnsigned(_this__u8e3s4);
}
function toStringImpl(_this__u8e3s4, radix) {
  _init_properties_boxedLong_kt__v24qrw();
  if (isZero(_this__u8e3s4)) {
    return '0';
  }
  if (isNegative(_this__u8e3s4)) {
    if (equalsLong(_this__u8e3s4, get_MIN_VALUE())) {
      var radixLong = fromInt(radix);
      var div = divide(_this__u8e3s4, radixLong);
      var rem = convertToInt(subtract(multiply(div, radixLong), _this__u8e3s4));
      var tmp = toStringImpl(div, radix);
      // Inline function 'kotlin.js.asDynamic' call
      // Inline function 'kotlin.js.unsafeCast' call
      return tmp + rem.toString(radix);
    } else {
      return '-' + toStringImpl(negate(_this__u8e3s4), radix);
    }
  }
  var digitsPerTime = radix === 2 ? 31 : radix <= 10 ? 9 : radix <= 21 ? 7 : radix <= 35 ? 6 : 5;
  var radixToPower = fromNumber(Math.pow(radix, digitsPerTime));
  var rem_0 = _this__u8e3s4;
  var result = '';
  while (true) {
    var remDiv = divide(rem_0, radixToPower);
    var intval = convertToInt(subtract(rem_0, multiply(remDiv, radixToPower)));
    // Inline function 'kotlin.js.asDynamic' call
    // Inline function 'kotlin.js.unsafeCast' call
    var digits = intval.toString(radix);
    rem_0 = remDiv;
    if (isZero(rem_0)) {
      return digits + result;
    } else {
      while (digits.length < digitsPerTime) {
        digits = '0' + digits;
      }
      result = digits + result;
    }
  }
}
function equalsLong(_this__u8e3s4, other) {
  _init_properties_boxedLong_kt__v24qrw();
  return _this__u8e3s4.high_1 === other.high_1 && _this__u8e3s4.low_1 === other.low_1;
}
function fromInt(value) {
  _init_properties_boxedLong_kt__v24qrw();
  return new Long(value, value < 0 ? -1 : 0);
}
function isNegative(_this__u8e3s4) {
  _init_properties_boxedLong_kt__v24qrw();
  return _this__u8e3s4.high_1 < 0;
}
function subtract(_this__u8e3s4, other) {
  _init_properties_boxedLong_kt__v24qrw();
  return add(_this__u8e3s4, negate(other));
}
function getLowBitsUnsigned(_this__u8e3s4) {
  _init_properties_boxedLong_kt__v24qrw();
  return _this__u8e3s4.low_1 >= 0 ? _this__u8e3s4.low_1 : 4.294967296E9 + _this__u8e3s4.low_1;
}
function isZero(_this__u8e3s4) {
  _init_properties_boxedLong_kt__v24qrw();
  return _this__u8e3s4.high_1 === 0 && _this__u8e3s4.low_1 === 0;
}
function multiply(_this__u8e3s4, other) {
  _init_properties_boxedLong_kt__v24qrw();
  if (isZero(_this__u8e3s4)) {
    return get_ZERO();
  } else if (isZero(other)) {
    return get_ZERO();
  }
  if (equalsLong(_this__u8e3s4, get_MIN_VALUE())) {
    return isOdd(other) ? get_MIN_VALUE() : get_ZERO();
  } else if (equalsLong(other, get_MIN_VALUE())) {
    return isOdd(_this__u8e3s4) ? get_MIN_VALUE() : get_ZERO();
  }
  if (isNegative(_this__u8e3s4)) {
    var tmp;
    if (isNegative(other)) {
      tmp = multiply(negate(_this__u8e3s4), negate(other));
    } else {
      tmp = negate(multiply(negate(_this__u8e3s4), other));
    }
    return tmp;
  } else if (isNegative(other)) {
    return negate(multiply(_this__u8e3s4, negate(other)));
  }
  if (lessThan(_this__u8e3s4, get_TWO_PWR_24_()) && lessThan(other, get_TWO_PWR_24_())) {
    return fromNumber(toNumber(_this__u8e3s4) * toNumber(other));
  }
  var a48 = _this__u8e3s4.high_1 >>> 16 | 0;
  var a32 = _this__u8e3s4.high_1 & 65535;
  var a16 = _this__u8e3s4.low_1 >>> 16 | 0;
  var a00 = _this__u8e3s4.low_1 & 65535;
  var b48 = other.high_1 >>> 16 | 0;
  var b32 = other.high_1 & 65535;
  var b16 = other.low_1 >>> 16 | 0;
  var b00 = other.low_1 & 65535;
  var c48 = 0;
  var c32 = 0;
  var c16 = 0;
  var c00 = 0;
  c00 = c00 + imul_0(a00, b00) | 0;
  c16 = c16 + (c00 >>> 16 | 0) | 0;
  c00 = c00 & 65535;
  c16 = c16 + imul_0(a16, b00) | 0;
  c32 = c32 + (c16 >>> 16 | 0) | 0;
  c16 = c16 & 65535;
  c16 = c16 + imul_0(a00, b16) | 0;
  c32 = c32 + (c16 >>> 16 | 0) | 0;
  c16 = c16 & 65535;
  c32 = c32 + imul_0(a32, b00) | 0;
  c48 = c48 + (c32 >>> 16 | 0) | 0;
  c32 = c32 & 65535;
  c32 = c32 + imul_0(a16, b16) | 0;
  c48 = c48 + (c32 >>> 16 | 0) | 0;
  c32 = c32 & 65535;
  c32 = c32 + imul_0(a00, b32) | 0;
  c48 = c48 + (c32 >>> 16 | 0) | 0;
  c32 = c32 & 65535;
  c48 = c48 + (((imul_0(a48, b00) + imul_0(a32, b16) | 0) + imul_0(a16, b32) | 0) + imul_0(a00, b48) | 0) | 0;
  c48 = c48 & 65535;
  return new Long(c16 << 16 | c00, c48 << 16 | c32);
}
function negate(_this__u8e3s4) {
  _init_properties_boxedLong_kt__v24qrw();
  return add(invert(_this__u8e3s4), new Long(1, 0));
}
function fromNumber(value) {
  _init_properties_boxedLong_kt__v24qrw();
  if (isNaN_0(value)) {
    return get_ZERO();
  } else if (value <= -9.223372036854776E18) {
    return get_MIN_VALUE();
  } else if (value + 1 >= 9.223372036854776E18) {
    return get_MAX_VALUE();
  } else if (value < 0) {
    return negate(fromNumber(-value));
  } else {
    var twoPwr32 = 4.294967296E9;
    // Inline function 'kotlin.js.jsBitwiseOr' call
    var tmp = value % twoPwr32 | 0;
    // Inline function 'kotlin.js.jsBitwiseOr' call
    var tmp$ret$1 = value / twoPwr32 | 0;
    return new Long(tmp, tmp$ret$1);
  }
}
function add(_this__u8e3s4, other) {
  _init_properties_boxedLong_kt__v24qrw();
  var a48 = _this__u8e3s4.high_1 >>> 16 | 0;
  var a32 = _this__u8e3s4.high_1 & 65535;
  var a16 = _this__u8e3s4.low_1 >>> 16 | 0;
  var a00 = _this__u8e3s4.low_1 & 65535;
  var b48 = other.high_1 >>> 16 | 0;
  var b32 = other.high_1 & 65535;
  var b16 = other.low_1 >>> 16 | 0;
  var b00 = other.low_1 & 65535;
  var c48 = 0;
  var c32 = 0;
  var c16 = 0;
  var c00 = 0;
  c00 = c00 + (a00 + b00 | 0) | 0;
  c16 = c16 + (c00 >>> 16 | 0) | 0;
  c00 = c00 & 65535;
  c16 = c16 + (a16 + b16 | 0) | 0;
  c32 = c32 + (c16 >>> 16 | 0) | 0;
  c16 = c16 & 65535;
  c32 = c32 + (a32 + b32 | 0) | 0;
  c48 = c48 + (c32 >>> 16 | 0) | 0;
  c32 = c32 & 65535;
  c48 = c48 + (a48 + b48 | 0) | 0;
  c48 = c48 & 65535;
  return new Long(c16 << 16 | c00, c48 << 16 | c32);
}
function isOdd(_this__u8e3s4) {
  _init_properties_boxedLong_kt__v24qrw();
  return (_this__u8e3s4.low_1 & 1) === 1;
}
function lessThan(_this__u8e3s4, other) {
  _init_properties_boxedLong_kt__v24qrw();
  return compare(_this__u8e3s4, other) < 0;
}
function invert(_this__u8e3s4) {
  _init_properties_boxedLong_kt__v24qrw();
  return new Long(~_this__u8e3s4.low_1, ~_this__u8e3s4.high_1);
}
function divide(_this__u8e3s4, other) {
  _init_properties_boxedLong_kt__v24qrw();
  if (isZero(other)) {
    throw Exception.new_kotlin_Exception_hsqbop_k$('division by zero');
  } else if (isZero(_this__u8e3s4)) {
    return get_ZERO();
  }
  if (equalsLong(_this__u8e3s4, get_MIN_VALUE())) {
    if (equalsLong(other, get_ONE()) || equalsLong(other, get_NEG_ONE())) {
      return get_MIN_VALUE();
    } else if (equalsLong(other, get_MIN_VALUE())) {
      return get_ONE();
    } else {
      var halfThis = shiftRight(_this__u8e3s4, 1);
      var approx = shiftLeft(divide(halfThis, other), 1);
      if (equalsLong(approx, get_ZERO())) {
        return isNegative(other) ? get_ONE() : get_NEG_ONE();
      } else {
        var rem = subtract(_this__u8e3s4, multiply(other, approx));
        return add(approx, divide(rem, other));
      }
    }
  } else if (equalsLong(other, get_MIN_VALUE())) {
    return get_ZERO();
  }
  if (isNegative(_this__u8e3s4)) {
    var tmp;
    if (isNegative(other)) {
      tmp = divide(negate(_this__u8e3s4), negate(other));
    } else {
      tmp = negate(divide(negate(_this__u8e3s4), other));
    }
    return tmp;
  } else if (isNegative(other)) {
    return negate(divide(_this__u8e3s4, negate(other)));
  }
  var res = get_ZERO();
  var rem_0 = _this__u8e3s4;
  while (greaterThanOrEqual(rem_0, other)) {
    var approxDouble = toNumber(rem_0) / toNumber(other);
    var approx2 = Math.max(1.0, Math.floor(approxDouble));
    var log2 = Math.ceil(Math.log(approx2) / Math.LN2);
    var delta = log2 <= 48 ? 1.0 : Math.pow(2.0, log2 - 48);
    var approxRes = fromNumber(approx2);
    var approxRem = multiply(approxRes, other);
    while (isNegative(approxRem) || greaterThan(approxRem, rem_0)) {
      approx2 = approx2 - delta;
      approxRes = fromNumber(approx2);
      approxRem = multiply(approxRes, other);
    }
    if (isZero(approxRes)) {
      approxRes = get_ONE();
    }
    res = add(res, approxRes);
    rem_0 = subtract(rem_0, approxRem);
  }
  return res;
}
function shiftRight(_this__u8e3s4, numBits) {
  _init_properties_boxedLong_kt__v24qrw();
  var numBits_0 = numBits & 63;
  if (numBits_0 === 0) {
    return _this__u8e3s4;
  } else {
    if (numBits_0 < 32) {
      return new Long(_this__u8e3s4.low_1 >>> numBits_0 | 0 | _this__u8e3s4.high_1 << (32 - numBits_0 | 0), _this__u8e3s4.high_1 >> numBits_0);
    } else {
      return new Long(_this__u8e3s4.high_1 >> (numBits_0 - 32 | 0), _this__u8e3s4.high_1 >= 0 ? 0 : -1);
    }
  }
}
function shiftLeft(_this__u8e3s4, numBits) {
  _init_properties_boxedLong_kt__v24qrw();
  var numBits_0 = numBits & 63;
  if (numBits_0 === 0) {
    return _this__u8e3s4;
  } else {
    if (numBits_0 < 32) {
      return new Long(_this__u8e3s4.low_1 << numBits_0, _this__u8e3s4.high_1 << numBits_0 | (_this__u8e3s4.low_1 >>> (32 - numBits_0 | 0) | 0));
    } else {
      return new Long(0, _this__u8e3s4.low_1 << (numBits_0 - 32 | 0));
    }
  }
}
function greaterThan(_this__u8e3s4, other) {
  _init_properties_boxedLong_kt__v24qrw();
  return compare(_this__u8e3s4, other) > 0;
}
function greaterThanOrEqual(_this__u8e3s4, other) {
  _init_properties_boxedLong_kt__v24qrw();
  return compare(_this__u8e3s4, other) >= 0;
}
function isLongArray(a) {
  _init_properties_boxedLong_kt__v24qrw();
  return isJsArray(a) && a.$type$ === 'LongArray';
}
function longArrayClass$lambda(it) {
  _init_properties_boxedLong_kt__v24qrw();
  return !(it == null) ? isLongArray(it) : false;
}
var properties_initialized_boxedLong_kt_lfwt2;
function _init_properties_boxedLong_kt__v24qrw() {
  if (!properties_initialized_boxedLong_kt_lfwt2) {
    properties_initialized_boxedLong_kt_lfwt2 = true;
    ZERO = fromInt(0);
    ONE = fromInt(1);
    NEG_ONE = fromInt(-1);
    MAX_VALUE = new Long(-1, 2147483647);
    MIN_VALUE = new Long(0, -2147483648);
    TWO_PWR_24_ = fromInt(16777216);
    // Inline function 'kotlin.js.unsafeCast' call
    var tmp = Array;
    longArrayClass = new PrimitiveKClassImpl(tmp, 'LongArray', longArrayClass$lambda);
  }
}
function arrayToString(array) {
  return joinToString(array, ', ', '[', ']', VOID, VOID, arrayToString$lambda);
}
function arrayToString$lambda(it) {
  return toString_1(it);
}
function toString_1(o) {
  var tmp;
  if (o == null) {
    tmp = 'null';
  } else if (isArrayish(o)) {
    tmp = '[...]';
  } else if (!(typeof o.toString === 'function')) {
    tmp = anyToString(o);
  } else {
    // Inline function 'kotlin.js.unsafeCast' call
    tmp = o.toString();
  }
  return tmp;
}
function anyToString(o) {
  return Object.prototype.toString.call(o);
}
function defineProp(obj, name, getter, setter, enumerable) {
  return Object.defineProperty(obj, name, {configurable: true, get: getter, set: setter, enumerable: enumerable});
}
function unboxIntrinsic(x) {
  // Inline function 'kotlin.error' call
  var message = 'Should be lowered';
  throw IllegalStateException.new_kotlin_IllegalStateException_w47ei6_k$(toString_1(message));
}
function captureStack(instance, constructorFunction) {
  if (Error.captureStackTrace != null) {
    Error.captureStackTrace(instance, constructorFunction);
  } else {
    // Inline function 'kotlin.js.asDynamic' call
    instance.stack = (new Error()).stack;
  }
}
function protoOf(constructor) {
  return constructor.prototype;
}
function createThis(ctor, box) {
  var self_0 = Object.create(ctor.prototype);
  boxApply(self_0, box);
  return self_0;
}
function boxApply(self_0, box) {
  if (box !== VOID) {
    Object.assign(self_0, box);
  }
}
function createExternalThis(ctor, superExternalCtor, parameters, box) {
  var tmp;
  if (box === VOID) {
    tmp = ctor;
  } else {
    var newCtor = class extends ctor {}
    Object.assign(newCtor.prototype, box);
    newCtor.constructor = ctor;
    tmp = newCtor;
  }
  var selfCtor = tmp;
  return Reflect.construct(superExternalCtor, parameters, selfCtor);
}
function isUndefined(value) {
  return value === VOID;
}
function setPropertiesToThrowableInstance(this_, message, cause) {
  this_.name = Object.getPrototypeOf(this_).constructor.name;
  if (message == null) {
    var tmp;
    if (isUndefined(message)) {
      var tmp1_elvis_lhs = cause == null ? null : cause.toString();
      tmp = tmp1_elvis_lhs == null ? VOID : tmp1_elvis_lhs;
    } else {
      tmp = VOID;
    }
    this_.message = tmp;
  }
}
function jsGenerateInterfaceSymbol() {
  return generateInterfaceSymbolById();
}
function createMetadata(kind, name, defaultConstructor, associatedObjectKey, associatedObjects, suspendArity) {
  var undef = VOID;
  return {kind: kind, simpleName: name, associatedObjectKey: associatedObjectKey, associatedObjects: associatedObjects, suspendArity: suspendArity, $kClass$: undef, defaultConstructor: defaultConstructor};
}
function initMetadataForClass(ctor, name, defaultConstructor, parent, interfaces, suspendArity, associatedObjectKey, associatedObjects) {
  var kind = 'class';
  initMetadataFor(kind, ctor, name, defaultConstructor, parent, interfaces, suspendArity, associatedObjectKey, associatedObjects);
}
function initMetadataFor(kind, ctor, name, defaultConstructor, parent, interfaces, suspendArity, associatedObjectKey, associatedObjects) {
  if (!(parent == null)) {
    ctor.prototype = Object.create(parent.prototype);
    ctor.prototype.constructor = ctor;
  }
  var metadata = createMetadata(kind, name, defaultConstructor, associatedObjectKey, associatedObjects, suspendArity);
  ctor.$metadata$ = metadata;
  var prototype = ctor.prototype;
  if (!(interfaces == null)) {
    var inductionVariable = 0;
    var last = interfaces.length;
    while (inductionVariable < last) {
      var i = interfaces[inductionVariable];
      inductionVariable = inductionVariable + 1 | 0;
      Object.assign(prototype, i.prototype);
      prototype[i.Symbol] = true;
    }
  }
  if (kind === 'interface') {
    ctor.Symbol = Symbol();
  }
}
function generateInterfaceSymbolById() {
  return '#__interface_' + generateInterfaceId();
}
function generateInterfaceId() {
  if (globalInterfaceId === VOID) {
    globalInterfaceId = 0;
  }
  // Inline function 'kotlin.js.unsafeCast' call
  globalInterfaceId = globalInterfaceId + 1 | 0;
  return globalInterfaceId;
}
var globalInterfaceId;
function initMetadataForObject(ctor, name, defaultConstructor, parent, interfaces, suspendArity, associatedObjectKey, associatedObjects) {
  var kind = 'object';
  initMetadataFor(kind, ctor, name, defaultConstructor, parent, interfaces, suspendArity, associatedObjectKey, associatedObjects);
}
function initMetadataForInterface(ctor, name, defaultConstructor, parent, interfaces, suspendArity, associatedObjectKey, associatedObjects) {
  var kind = 'interface';
  initMetadataFor(kind, ctor, name, defaultConstructor, parent, interfaces, suspendArity, associatedObjectKey, associatedObjects);
}
function initMetadataForLambda(ctor, parent, interfaces, suspendArity) {
  initMetadataForClass(ctor, 'Lambda', VOID, parent, interfaces, suspendArity, VOID, VOID);
}
function initMetadataForCoroutine(ctor, parent, interfaces, suspendArity) {
  initMetadataForClass(ctor, 'Coroutine', VOID, parent, interfaces, suspendArity, VOID, VOID);
}
function initMetadataForFunctionReference(ctor, parent, interfaces, suspendArity) {
  initMetadataForClass(ctor, 'FunctionReference', VOID, parent, interfaces, suspendArity, VOID, VOID);
}
function initMetadataForCompanion(ctor, parent, interfaces, suspendArity) {
  initMetadataForObject(ctor, 'Companion', VOID, parent, interfaces, suspendArity, VOID, VOID);
}
function primitiveArrayConcat(args) {
  var size_local = 0;
  var inductionVariable = 0;
  var last = args.length - 1 | 0;
  if (inductionVariable <= last)
    do {
      var i = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      var tmp = size_local;
      // Inline function 'kotlin.js.unsafeCast' call
      // Inline function 'kotlin.js.asDynamic' call
      size_local = tmp + args[i].length | 0;
    }
     while (!(i === last));
  var a = args[0];
  // Inline function 'kotlin.js.unsafeCast' call
  var result = new a.constructor(size_local);
  // Inline function 'kotlin.js.asDynamic' call
  if (a.$type$ != null) {
    // Inline function 'kotlin.js.asDynamic' call
    // Inline function 'withType' call
    result.$type$ = a.$type$;
  }
  size_local = 0;
  var inductionVariable_0 = 0;
  var last_0 = args.length - 1 | 0;
  if (inductionVariable_0 <= last_0)
    do {
      var i_0 = inductionVariable_0;
      inductionVariable_0 = inductionVariable_0 + 1 | 0;
      // Inline function 'kotlin.js.unsafeCast' call
      // Inline function 'kotlin.js.asDynamic' call
      var arr = args[i_0];
      var inductionVariable_1 = 0;
      var last_1 = arr.length - 1 | 0;
      if (inductionVariable_1 <= last_1)
        do {
          var j = inductionVariable_1;
          inductionVariable_1 = inductionVariable_1 + 1 | 0;
          var _unary__edvuaz = size_local;
          size_local = _unary__edvuaz + 1 | 0;
          result[_unary__edvuaz] = arr[j];
        }
         while (!(j === last_1));
    }
     while (!(i_0 === last_0));
  // Inline function 'kotlin.js.unsafeCast' call
  // Inline function 'kotlin.js.asDynamic' call
  return result;
}
function isArrayish(o) {
  return isJsArray(o) || isView(o);
}
function isJsArray(obj) {
  // Inline function 'kotlin.js.unsafeCast' call
  return Array.isArray(obj);
}
function isInterface(obj, iface) {
  return obj[iface.Symbol] === true;
}
function isCharSequence(value) {
  return typeof value === 'string' || isInterface(value, CharSequence);
}
function get_VOID() {
  _init_properties_void_kt__3zg9as();
  return VOID;
}
var VOID;
var properties_initialized_void_kt_e4ret2;
function _init_properties_void_kt__3zg9as() {
  if (!properties_initialized_void_kt_e4ret2) {
    properties_initialized_void_kt_e4ret2 = true;
    VOID = void 0;
  }
}
function isNaN_0(_this__u8e3s4) {
  return !(_this__u8e3s4 === _this__u8e3s4);
}
function countOneBits(_this__u8e3s4) {
  var v = _this__u8e3s4;
  v = (v & 1431655765) + ((v >>> 1 | 0) & 1431655765) | 0;
  v = (v & 858993459) + ((v >>> 2 | 0) & 858993459) | 0;
  v = (v & 252645135) + ((v >>> 4 | 0) & 252645135) | 0;
  v = (v & 16711935) + ((v >>> 8 | 0) & 16711935) | 0;
  v = (v & 65535) + (v >>> 16 | 0) | 0;
  return v;
}
var Unit_instance;
function Unit_getInstance() {
  return Unit_instance;
}
function collectionToArray(collection) {
  return collectionToArrayCommonImpl(collection);
}
function checkCountOverflow(count) {
  if (count < 0) {
    throwCountOverflow();
  }
  return count;
}
function checkIndexOverflow(index) {
  if (index < 0) {
    throwIndexOverflow();
  }
  return index;
}
function listOf(element) {
  // Inline function 'kotlin.arrayOf' call
  // Inline function 'kotlin.js.unsafeCast' call
  // Inline function 'kotlin.js.asDynamic' call
  var tmp$ret$0 = [element];
  return ArrayList.new_kotlin_collections_ArrayList_qfbsh5_k$(tmp$ret$0);
}
function copyToArray(collection) {
  var tmp;
  // Inline function 'kotlin.js.asDynamic' call
  if (collection.toArray !== undefined) {
    // Inline function 'kotlin.js.asDynamic' call
    // Inline function 'kotlin.js.unsafeCast' call
    tmp = collection.toArray();
  } else {
    // Inline function 'kotlin.js.unsafeCast' call
    // Inline function 'kotlin.js.asDynamic' call
    tmp = collectionToArray(collection);
  }
  return tmp;
}
var Companion_instance_0;
function Companion_getInstance_0() {
  if (Companion_instance_0 === VOID)
    new Companion_0();
  return Companion_instance_0;
}
function rangeCheck($this, index) {
  // Inline function 'kotlin.apply' call
  Companion_instance_1.checkElementIndex_s0yg86_k$(index, $this.get_size_woubt6_k$());
  return index;
}
function insertionRangeCheck($this, index) {
  // Inline function 'kotlin.apply' call
  Companion_instance_1.checkPositionIndex_w4k0on_k$(index, $this.get_size_woubt6_k$());
  return index;
}
function init_kotlin_UnsupportedOperationException(_this__u8e3s4) {
  captureStack(_this__u8e3s4, _this__u8e3s4.$throwableCtor_3);
}
function init_kotlin_IllegalStateException(_this__u8e3s4) {
  captureStack(_this__u8e3s4, _this__u8e3s4.$throwableCtor_3);
}
function init_kotlin_IllegalArgumentException(_this__u8e3s4) {
  captureStack(_this__u8e3s4, _this__u8e3s4.$throwableCtor_3);
}
function init_kotlin_RuntimeException(_this__u8e3s4) {
  captureStack(_this__u8e3s4, _this__u8e3s4.$throwableCtor_2);
}
function init_kotlin_Exception(_this__u8e3s4) {
  captureStack(_this__u8e3s4, _this__u8e3s4.$throwableCtor_1);
}
function init_kotlin_NoSuchElementException(_this__u8e3s4) {
  captureStack(_this__u8e3s4, _this__u8e3s4.$throwableCtor_3);
}
function init_kotlin_IndexOutOfBoundsException(_this__u8e3s4) {
  captureStack(_this__u8e3s4, _this__u8e3s4.$throwableCtor_3);
}
function init_kotlin_ArithmeticException(_this__u8e3s4) {
  captureStack(_this__u8e3s4, _this__u8e3s4.$throwableCtor_3);
}
function AbstractCollection$toString$lambda(this$0) {
  return (it) => it === this$0 ? '(this Collection)' : toString_0(it);
}
var Companion_instance_1;
function Companion_getInstance_1() {
  return Companion_instance_1;
}
function collectionToArrayCommonImpl(collection) {
  if (collection.isEmpty_y1axqb_k$()) {
    // Inline function 'kotlin.emptyArray' call
    return [];
  }
  // Inline function 'kotlin.arrayOfNulls' call
  var size = collection.get_size_woubt6_k$();
  var destination = Array(size);
  var iterator = collection.iterator_jk1svi_k$();
  var index = 0;
  while (iterator.hasNext_bitz1p_k$()) {
    var _unary__edvuaz = index;
    index = _unary__edvuaz + 1 | 0;
    destination[_unary__edvuaz] = iterator.next_20eer_k$();
  }
  return destination;
}
function emptyList() {
  return EmptyList_getInstance();
}
function optimizeReadOnlyList(_this__u8e3s4) {
  switch (_this__u8e3s4.get_size_woubt6_k$()) {
    case 0:
      return emptyList();
    case 1:
      return listOf(_this__u8e3s4.get_c1px32_k$(0));
    default:
      return _this__u8e3s4;
  }
}
function throwCountOverflow() {
  throw ArithmeticException.new_kotlin_ArithmeticException_y2sjkx_k$('Count overflow has happened.');
}
function throwIndexOverflow() {
  throw ArithmeticException.new_kotlin_ArithmeticException_y2sjkx_k$('Index overflow has happened.');
}
var EmptyList_instance;
function EmptyList_getInstance() {
  if (EmptyList_instance === VOID)
    new EmptyList();
  return EmptyList_instance;
}
var EmptyIterator_instance;
function EmptyIterator_getInstance() {
  return EmptyIterator_instance;
}
function getProgressionLastElement(start, end, step) {
  var tmp;
  if (step > 0) {
    tmp = start >= end ? end : end - differenceModulo(end, start, step) | 0;
  } else if (step < 0) {
    tmp = start <= end ? end : end + differenceModulo(start, end, -step | 0) | 0;
  } else {
    throw IllegalArgumentException.new_kotlin_IllegalArgumentException_sfqr8_k$('Step is zero.');
  }
  return tmp;
}
function differenceModulo(a, b, c) {
  return mod(mod(a, c) - mod(b, c) | 0, c);
}
function mod(a, b) {
  var mod = a % b | 0;
  return mod >= 0 ? mod : mod + b | 0;
}
var Companion_instance_2;
function Companion_getInstance_2() {
  if (Companion_instance_2 === VOID)
    new Companion_2();
  return Companion_instance_2;
}
var Companion_instance_3;
function Companion_getInstance_3() {
  return Companion_instance_3;
}
function appendElement(_this__u8e3s4, element, transform) {
  if (!(transform == null))
    _this__u8e3s4.append_jgojdo_k$(transform(element));
  else {
    if (element == null ? true : isCharSequence(element))
      _this__u8e3s4.append_jgojdo_k$(element);
    else {
      if (element instanceof Char)
        _this__u8e3s4.append_t84oo1_k$(element.value_1);
      else {
        _this__u8e3s4.append_jgojdo_k$(toString_1(element));
      }
    }
  }
}
function solveSeries(games, ready, practice, status, allowPractice) {
  return (new Ledger(games, ready, practice, status)).fit_9g54cs_k$(allowPractice).wire_2683p_k$();
}
function solveJoint(places, choices, required) {
  return joint(places, choices, required);
}
function arrange($this, edges) {
  var n = $this.places_1;
  var m = $this.size_1 + n | 0;
  var base = n + 1 | 0;
  var locked = imul_0(base, base);
  var unavailable = imul_0(imul_0(base, base), base);
  var tmp = 0;
  // Inline function 'kotlin.arrayOfNulls' call
  var tmp_0 = Array(n);
  while (tmp < n) {
    var tmp_1 = tmp;
    var position = 1 << (tmp_1 % 5 | 0);
    var group = tmp_1 < 5 ? position : position << 5;
    var tmp_2 = 0;
    var tmp_3 = new Int32Array(m);
    while (tmp_2 < m) {
      var tmp_4 = tmp_2;
      var tmp_5;
      if (tmp_4 >= $this.size_1) {
        tmp_5 = base;
      } else if ((edges[tmp_4] & group) === 0) {
        tmp_5 = unavailable;
      } else {
        var drill = !(($this.ready_1[tmp_4] & position) === 0) ? 0 : 1;
        tmp_5 = $this.status_1[tmp_4] === 1 ? drill - locked | 0 : drill;
      }
      tmp_3[tmp_4] = tmp_5;
      tmp_2 = tmp_2 + 1 | 0;
    }
    tmp_0[tmp_1] = tmp_3;
    tmp = tmp + 1 | 0;
  }
  var cost = tmp_0;
  return assign(cost, $this.size_1, unavailable);
}
function lockConflict($this, edges) {
  var best = new Proof();
  var inductionVariable = 1;
  var last = 1 << $this.locks_1.get_size_woubt6_k$();
  if (inductionVariable < last)
    do {
      var set = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      // Inline function 'kotlin.collections.filterIndexed' call
      var tmp0 = $this.locks_1;
      // Inline function 'kotlin.collections.filterIndexedTo' call
      var destination = ArrayList.new_kotlin_collections_ArrayList_ony0vx_k$();
      // Inline function 'kotlin.collections.forEachIndexed' call
      var index = 0;
      var _iterator__ex2g4s = tmp0.iterator_jk1svi_k$();
      while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
        var item = _iterator__ex2g4s.next_20eer_k$();
        var _unary__edvuaz = index;
        index = _unary__edvuaz + 1 | 0;
        if (!((set & 1 << checkIndexOverflow(_unary__edvuaz)) === 0)) {
          destination.add_utx5q5_k$(item);
        }
      }
      var names = destination;
      // Inline function 'kotlin.collections.fold' call
      var accumulator = 0;
      var _iterator__ex2g4s_0 = names.iterator_jk1svi_k$();
      while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
        var element = _iterator__ex2g4s_0.next_20eer_k$();
        accumulator = accumulator | edges[element];
      }
      var roles = accumulator;
      var count = countOneBits(roles);
      var gap = names.get_size_woubt6_k$() - count | 0;
      if (gap > 0 && (gap > (best.demand_1 - best.supply_1 | 0) || (gap === (best.demand_1 - best.supply_1 | 0) && names.get_size_woubt6_k$() < best.demand_1))) {
        best = new Proof(3, roles, names.get_size_woubt6_k$(), count, 0, toIntArray(names));
      }
    }
     while (inductionVariable < last);
  // Inline function 'kotlin.check' call
  if (!(best.kind_1 === 3)) {
    throw IllegalStateException.new_kotlin_IllegalStateException_w47ei6_k$('Check failed.');
  }
  return best;
}
function bottleneck($this, edges) {
  var width = $this.games_1 === 1 ? 5 : 10;
  var all = (1 << width) - 1 | 0;
  var contained = new Int32Array(all + 1 | 0);
  var kept = new Int32Array(all + 1 | 0);
  var inductionVariable = 0;
  var last = edges.length - 1 | 0;
  if (inductionVariable <= last)
    do {
      var i = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      var _index_0__fvwizt = edges[i];
      contained[_index_0__fvwizt] = contained[_index_0__fvwizt] + 1 | 0;
      if ($this.status_1[i] === 1) {
        var _index_0__fvwizt_0 = edges[i];
        kept[_index_0__fvwizt_0] = kept[_index_0__fvwizt_0] + 1 | 0;
      }
    }
     while (inductionVariable <= last);
  var inductionVariable_0 = 0;
  if (inductionVariable_0 < width)
    do {
      var b = inductionVariable_0;
      inductionVariable_0 = inductionVariable_0 + 1 | 0;
      var flag = 1 << b;
      var inductionVariable_1 = 1;
      if (inductionVariable_1 <= all)
        do {
          var s = inductionVariable_1;
          inductionVariable_1 = inductionVariable_1 + 1 | 0;
          if (!((s & flag) === 0)) {
            var _index_0__fvwizt_1 = s;
            contained[_index_0__fvwizt_1] = contained[_index_0__fvwizt_1] + contained[s ^ flag] | 0;
            var _index_0__fvwizt_2 = s;
            kept[_index_0__fvwizt_2] = kept[_index_0__fvwizt_2] + kept[s ^ flag] | 0;
          }
        }
         while (!(s === all));
    }
     while (inductionVariable_0 < width);
  var margin = 2147483647;
  var chosen = 0;
  var demand = 0;
  var inductionVariable_2 = 1;
  if (inductionVariable_2 <= all)
    $l$loop: do {
      var s_0 = inductionVariable_2;
      inductionVariable_2 = inductionVariable_2 + 1 | 0;
      var need = countOneBits(s_0 & 31) + imul_0($this.games_1 - 1 | 0, countOneBits(s_0 >> 5)) | 0;
      var complement = s_0 ^ all;
      var permanent = $this.locks_1.get_size_woubt6_k$() - kept[complement] | 0;
      if (permanent >= need)
        continue $l$loop;
      var slack = ($this.size_1 - contained[complement] | 0) - need | 0;
      if (slack < margin || (slack === margin && need < demand)) {
        chosen = s_0;
        margin = slack;
        demand = need;
      }
    }
     while (!(s_0 === all));
  if (chosen === 0)
    return new Proof();
  // Inline function 'kotlin.collections.filter' call
  var tmp0 = get_indices(edges);
  // Inline function 'kotlin.collections.filterTo' call
  var destination = ArrayList.new_kotlin_collections_ArrayList_ony0vx_k$();
  var inductionVariable_3 = tmp0.first_1;
  var last_0 = tmp0.last_1;
  if (inductionVariable_3 <= last_0)
    do {
      var element = inductionVariable_3;
      inductionVariable_3 = inductionVariable_3 + 1 | 0;
      if (!((edges[element] & chosen) === 0)) {
        destination.add_utx5q5_k$(element);
      }
    }
     while (!(element === last_0));
  var names = toIntArray(destination);
  // Inline function 'kotlin.comparisons.maxOf' call
  var b_0 = margin + 1 | 0;
  var loss = Math.max(0, b_0);
  // Inline function 'kotlin.collections.filter' call
  // Inline function 'kotlin.collections.filterTo' call
  var destination_0 = ArrayList.new_kotlin_collections_ArrayList_ony0vx_k$();
  var inductionVariable_4 = 0;
  var last_1 = names.length;
  while (inductionVariable_4 < last_1) {
    var element_0 = names[inductionVariable_4];
    inductionVariable_4 = inductionVariable_4 + 1 | 0;
    if (!($this.status_1[element_0] === 1)) {
      destination_0.add_utx5q5_k$(element_0);
    }
  }
  var example = toIntArray(take(destination_0, loss));
  // Inline function 'kotlin.check' call
  if (!(example.length === loss)) {
    throw IllegalStateException.new_kotlin_IllegalStateException_w47ei6_k$('Check failed.');
  }
  return new Proof(margin < 0 ? 1 : 2, chosen, demand, names.length, loss, names, example);
}
function joint(places, choices, required) {
  var size = required.length;
  // Inline function 'kotlin.require' call
  // Inline function 'kotlin.require' call
  if (!((10 <= places ? places <= 50 : false) && (places % 10 | 0) === 0)) {
    var message = 'Failed requirement.';
    throw IllegalArgumentException.new_kotlin_IllegalArgumentException_sfqr8_k$(toString_1(message));
  }
  var tmp;
  var tmp_0;
  if (size <= 300) {
    var tmp$ret$3;
    $l$block: {
      // Inline function 'kotlin.collections.all' call
      var inductionVariable = 0;
      var last = required.length;
      while (inductionVariable < last) {
        var element = required[inductionVariable];
        inductionVariable = inductionVariable + 1 | 0;
        if (!(0 <= element ? element <= 1 : false)) {
          tmp$ret$3 = false;
          break $l$block;
        }
      }
      tmp$ret$3 = true;
    }
    tmp_0 = tmp$ret$3;
  } else {
    tmp_0 = false;
  }
  if (tmp_0) {
    tmp = sum(required) <= 10;
  } else {
    tmp = false;
  }
  // Inline function 'kotlin.require' call
  // Inline function 'kotlin.require' call
  if (!tmp) {
    var message_0 = 'Failed requirement.';
    throw IllegalArgumentException.new_kotlin_IllegalArgumentException_sfqr8_k$(toString_1(message_0));
  }
  var tmp_1;
  if (choices.length === imul_0(places, size)) {
    var tmp$ret$8;
    $l$block_0: {
      // Inline function 'kotlin.collections.all' call
      var inductionVariable_0 = 0;
      var last_0 = choices.length;
      while (inductionVariable_0 < last_0) {
        var element_0 = choices[inductionVariable_0];
        inductionVariable_0 = inductionVariable_0 + 1 | 0;
        if (!(0 <= element_0 ? element_0 <= 2 : false)) {
          tmp$ret$8 = false;
          break $l$block_0;
        }
      }
      tmp$ret$8 = true;
    }
    tmp_1 = tmp$ret$8;
  } else {
    tmp_1 = false;
  }
  // Inline function 'kotlin.require' call
  // Inline function 'kotlin.require' call
  if (!tmp_1) {
    var message_1 = 'Failed requirement.';
    throw IllegalArgumentException.new_kotlin_IllegalArgumentException_sfqr8_k$(toString_1(message_1));
  }
  var base = places + 1 | 0;
  var locked = imul_0(base, base);
  var unavailable = imul_0(locked, base);
  var tmp_2 = 0;
  // Inline function 'kotlin.arrayOfNulls' call
  var tmp_3 = Array(places);
  while (tmp_2 < places) {
    var tmp_4 = tmp_2;
    var tmp_5 = 0;
    var tmp_6 = size + places | 0;
    var tmp_7 = new Int32Array(tmp_6);
    while (tmp_5 < tmp_6) {
      var tmp_8 = tmp_5;
      tmp_7[tmp_8] = tmp_8 >= size ? base : choices[imul_0(tmp_4, size) + tmp_8 | 0] === 0 ? unavailable : (choices[imul_0(tmp_4, size) + tmp_8 | 0] - 1 | 0) - imul_0(locked, required[tmp_8]) | 0;
      tmp_5 = tmp_5 + 1 | 0;
    }
    tmp_3[tmp_4] = tmp_7;
    tmp_2 = tmp_2 + 1 | 0;
  }
  var matrix = tmp_3;
  return assign(matrix, size, unavailable);
}
function assign(cost, size, unavailable) {
  var n = cost.length;
  var m = size + n | 0;
  var u = new Int32Array(n + 1 | 0);
  var v = new Int32Array(m + 1 | 0);
  var at = new Int32Array(m + 1 | 0);
  var via = new Int32Array(m + 1 | 0);
  var inductionVariable = 1;
  if (inductionVariable <= n)
    do {
      var i = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      at[0] = i;
      var j = 0;
      var tmp = 0;
      var tmp_0 = m + 1 | 0;
      var tmp_1 = new Int32Array(tmp_0);
      while (tmp < tmp_0) {
        tmp_1[tmp] = 1000000;
        tmp = tmp + 1 | 0;
      }
      var slack = tmp_1;
      var seen = booleanArray(m + 1 | 0);
      do {
        seen[j] = true;
        var row = at[j];
        var step = 1000000;
        var next = 0;
        var inductionVariable_0 = 1;
        if (inductionVariable_0 <= m)
          $l$loop: do {
            var k = inductionVariable_0;
            inductionVariable_0 = inductionVariable_0 + 1 | 0;
            if (seen[k])
              continue $l$loop;
            var w = (cost[row - 1 | 0][k - 1 | 0] - u[row] | 0) - v[k] | 0;
            if (w < slack[k]) {
              slack[k] = w;
              via[k] = j;
            }
            if (slack[k] < step) {
              step = slack[k];
              next = k;
            }
          }
           while (!(k === m));
        var inductionVariable_1 = 0;
        if (inductionVariable_1 <= m)
          do {
            var k_0 = inductionVariable_1;
            inductionVariable_1 = inductionVariable_1 + 1 | 0;
            if (seen[k_0]) {
              var _index_0__fvwizt = at[k_0];
              u[_index_0__fvwizt] = u[_index_0__fvwizt] + step | 0;
              var _index_0__fvwizt_0 = k_0;
              v[_index_0__fvwizt_0] = v[_index_0__fvwizt_0] - step | 0;
            } else {
              var _index_0__fvwizt_1 = k_0;
              slack[_index_0__fvwizt_1] = slack[_index_0__fvwizt_1] - step | 0;
            }
          }
           while (!(k_0 === m));
        j = next;
      }
       while (!(at[j] === 0));
      do {
        var prev = via[j];
        at[j] = at[prev];
        j = prev;
      }
       while (!(j === 0));
    }
     while (!(i === n));
  var tmp_2 = 0;
  var tmp_3 = new Int32Array(n);
  while (tmp_2 < n) {
    tmp_3[tmp_2] = -1;
    tmp_2 = tmp_2 + 1 | 0;
  }
  var answer = tmp_3;
  var inductionVariable_2 = 1;
  if (inductionVariable_2 <= size)
    do {
      var k_1 = inductionVariable_2;
      inductionVariable_2 = inductionVariable_2 + 1 | 0;
      if (!(at[k_1] === 0)) {
        // Inline function 'kotlin.check' call
        if (!(cost[at[k_1] - 1 | 0][k_1 - 1 | 0] < unavailable)) {
          throw IllegalStateException.new_kotlin_IllegalStateException_w47ei6_k$('Check failed.');
        }
        answer[at[k_1] - 1 | 0] = k_1 - 1 | 0;
      }
    }
     while (!(k_1 === size));
  return answer;
}
//region block: post-declaration
initMetadataForInterface(CharSequence, 'CharSequence');
initMetadataForClass(Number_0, 'Number');
initMetadataForClass(Char, 'Char');
initMetadataForInterface(Collection, 'Collection');
initMetadataForInterface(KtList, 'List', VOID, VOID, [Collection]);
initMetadataForCompanion(Companion);
initMetadataForClass(Long, 'Long');
initMetadataForObject(Unit, 'Unit');
initMetadataForClass(AbstractCollection, 'AbstractCollection', VOID, VOID, [Collection]);
initMetadataForClass(AbstractMutableCollection, 'AbstractMutableCollection', VOID, VOID, [Collection]);
initMetadataForClass(IteratorImpl, 'IteratorImpl');
initMetadataForClass(AbstractMutableList, 'AbstractMutableList', VOID, VOID, [KtList, Collection]);
initMetadataForCompanion(Companion_0);
initMetadataForClass(ArrayList, 'ArrayList', ArrayList.new_kotlin_collections_ArrayList_ony0vx_k$, VOID, [KtList, Collection]);
initMetadataForClass(Exception, 'Exception', Exception.new_kotlin_Exception_f32mds_k$);
initMetadataForClass(RuntimeException, 'RuntimeException', RuntimeException.new_kotlin_RuntimeException_29f9zq_k$);
initMetadataForClass(UnsupportedOperationException, 'UnsupportedOperationException', UnsupportedOperationException.new_kotlin_UnsupportedOperationException_cv3bvm_k$);
initMetadataForClass(IllegalStateException, 'IllegalStateException', IllegalStateException.new_kotlin_IllegalStateException_1wtnp1_k$);
initMetadataForClass(IllegalArgumentException, 'IllegalArgumentException', IllegalArgumentException.new_kotlin_IllegalArgumentException_pv5o3f_k$);
initMetadataForClass(NoSuchElementException, 'NoSuchElementException', NoSuchElementException.new_kotlin_NoSuchElementException_wy3d4q_k$);
initMetadataForClass(IndexOutOfBoundsException, 'IndexOutOfBoundsException', IndexOutOfBoundsException.new_kotlin_IndexOutOfBoundsException_cc7xqw_k$);
initMetadataForClass(ArithmeticException, 'ArithmeticException', ArithmeticException.new_kotlin_ArithmeticException_t7nj4q_k$);
initMetadataForClass(KClassImpl, 'KClassImpl');
initMetadataForClass(PrimitiveKClassImpl, 'PrimitiveKClassImpl');
initMetadataForClass(StringBuilder, 'StringBuilder', StringBuilder.new_kotlin_text_StringBuilder_u46mrb_k$, VOID, [CharSequence]);
initMetadataForCompanion(Companion_1);
initMetadataForObject(EmptyList, 'EmptyList', VOID, VOID, [KtList]);
initMetadataForObject(EmptyIterator, 'EmptyIterator');
initMetadataForClass(IntIterator, 'IntIterator');
initMetadataForCompanion(Companion_2);
initMetadataForClass(IntProgression, 'IntProgression');
initMetadataForClass(IntRange, 'IntRange');
initMetadataForClass(IntProgressionIterator, 'IntProgressionIterator');
initMetadataForCompanion(Companion_3);
initMetadataForClass(Ledger, 'Ledger');
initMetadataForClass(Proof, 'Proof', Proof);
initMetadataForClass(Fit, 'Fit');
//endregion
//region block: init
Unit_instance = new Unit();
Companion_instance_1 = new Companion_1();
EmptyIterator_instance = new EmptyIterator();
Companion_instance_3 = new Companion_3();
//endregion
//region block: exports
export {
  solveSeries as solveSeries,
  solveJoint as solveJoint,
};
//endregion
